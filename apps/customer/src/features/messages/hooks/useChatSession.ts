import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { chatApi, orderApi } from '@repo/api';
import { useOrderChat, mergeChatHistory } from '@repo/socket';
import { ChatMessage } from '../data/mockMessages';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useChatTyping } from './useChatTyping';

interface UseChatSessionProps {
  chatId: string;
  initialMessages: ChatMessage[];
  isDriverApp?: boolean;
}

export function useChatSession({ chatId, initialMessages, isDriverApp = false }: UseChatSessionProps) {
  const { user } = useAuth();
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [stickyOrder, setStickyOrder] = useState<any>(null);
  const [retryTrigger, setRetryTrigger] = useState(0);
  const messagesRef = useRef(localMessages);
  messagesRef.current = localMessages;
  const scopeRef = useRef("");

  const refetch = useCallback(() => {
    setRetryTrigger(prev => prev + 1);
  }, []);

  // Parse real orderId from chatId
  const orderId = useMemo(() => {
    if (!chatId) return null;
    if (chatId.startsWith("order_")) {
      return parseInt(chatId.replace("order_", ""), 10);
    }
    const num = Number(chatId);
    if (!isNaN(num)) {
      return num;
    }
    return null;
  }, [chatId]);

  // Load message history & order context from API if active order
  useEffect(() => {
    let cancelled = false;
    const idsAtRequest = new Set(messagesRef.current.map(message => message.id));
    const scope = `${user?.id}:${orderId}`;
    if (scopeRef.current !== scope) {
      scopeRef.current = scope;
      setLocalMessages([]);
      setStickyOrder(null);
    }
    if (orderId) {
      setIsLoading(true);
      setIsError(false);

      // Fetch order details to populate header card if needed (independent)
      orderApi.getOrderById(orderId)
        .then(res => {
          if (!cancelled && res.statusCode === 200 && res.data) {
            const ord = res.data;
            const card = {
              orderId: ord.id.toString(),
              restaurantName: ord.restaurant.name,
              restaurantImage: ord.restaurant.imageUrl,
              status: ord.orderStatus,
              total: ord.totalAmount,
              itemCount: ord.orderItems.reduce((acc: number, item: any) => acc + item.quantity, 0),
              dishNames: ord.orderItems.map((item: any) => item.dish.name).join(", ")
            };
            setStickyOrder(card);
          }
        })
        .catch(err => {
          console.error("Error fetching order context:", err);
        });

      // Fetch chat history
      chatApi.getOrderChatHistory(orderId)
        .then(res => {
          if (!cancelled && res.statusCode === 200 && res.data) {
            const fetched = res.data.map((m: any, idx: number) => ({
              id: m.id?.toString() || `msg-${m.timestamp || ''}-${idx}`,
              senderId: isDriverApp 
                ? (m.senderType === "CUSTOMER" ? "customer" : "me")
                : (m.senderType === "DRIVER" ? "driver" : "me"),
              text: m.message,
              timestamp: m.timestamp || new Date().toISOString(),
              isMe: isDriverApp ? (m.senderType === "DRIVER") : (m.senderType === "CUSTOMER")
            }));
            setLocalMessages(current => mergeChatHistory(fetched, current, idsAtRequest));

            // Mark all messages as read on backend and dispatch event
            if (user?.id) {
              chatApi.markAsRead(orderId, user.id)
                .then(() => {
                  if (!cancelled && typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent("messagesMarkedAsRead", { detail: { orderId } }));
                  }
                })
                .catch(err => console.error("Error marking messages as read:", err));
            }
          }
        })
        .catch(err => {
          console.error("Error loading chat history:", err);
          if (!cancelled) setIsError(true);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    } else {
      setLocalMessages([]);
      setIsLoading(false);
      setStickyOrder(null);
      setIsError(false);
    }
    return () => { cancelled = true; };
  }, [chatId, orderId, isDriverApp, retryTrigger, user?.id]);

  // Setup WebSocket connection
  const onMessageReceived = useCallback((newMsg: any) => {
    const mappedMsg: ChatMessage = {
      id: `socket-${Date.now()}-${Math.random()}`,
      senderId: isDriverApp
        ? (newMsg.senderType === "CUSTOMER" ? "customer" : "me")
        : (newMsg.senderType === "DRIVER" ? "driver" : "me"),
      text: newMsg.message,
      timestamp: newMsg.timestamp || new Date().toISOString(),
      isMe: isDriverApp ? (newMsg.senderType === "DRIVER") : (newMsg.senderType === "CUSTOMER")
    };

    setLocalMessages(prev => {
      // Prevent duplicate messages
      const exists = prev.some(m => 
        m.isMe === mappedMsg.isMe && m.text === mappedMsg.text && m.timestamp === mappedMsg.timestamp
      );
      if (exists) return prev;
      return [...prev, mappedMsg];
    });

    // Mark as read in backend since user is currently looking at this chat room
    if (user?.id && orderId && !mappedMsg.isMe) {
      chatApi.markAsRead(orderId, user.id)
        .then(() => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent("messagesMarkedAsRead", { detail: { orderId } }));
          }
        })
        .catch(err => console.error("Error marking messages as read:", err));
    }
  }, [isDriverApp, user?.id, orderId]);

  const { connected, sendMessage, sendTypingStatus } = useOrderChat(orderId, onMessageReceived);

  // Backfill messages sent before subscription readiness or while disconnected.
  useEffect(() => { if (connected) refetch(); }, [connected, refetch]);

  const { partnerIsTyping, handleUserTyping } = useChatTyping({
    orderId,
    isDriverApp
  });

  // A successful publish means handed to the transport, not acknowledged by the server.
  const handleSendMessage = useCallback((text: string): boolean => {
    if (!text.trim() || !orderId || !sendMessage(text)) return false;
    const newMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      text,
      senderId: 'me',
      isMe: true,
      timestamp: new Date().toISOString(),
    };
    setLocalMessages(prev => [...prev, newMessage]);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent("messageSent", {
        detail: { orderId, text, timestamp: newMessage.timestamp }
      }));
    }
    return true;
  }, [orderId, sendMessage]);

  return {
    localMessages,
    isLoading,
    isError,
    stickyOrder,
    sendMessage: handleSendMessage,
    sendTypingStatus,
    handleUserTyping,
    partnerIsTyping,
    orderId,
    refetch
  };
}
