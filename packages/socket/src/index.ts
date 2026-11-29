"use client";

// Client exports
export { SocketClient, type SocketConfig } from "./socket-client";
export { SocketProvider, useSocket } from "./SocketProvider";
export { InboxRefreshBridge } from "./InboxRefreshBridge";
export { mergeChatHistory } from "./chat-history";

// Integration hooks for apps
export { useDriverLocationUpdate } from "./hooks/useDriverLocationUpdate";
export { useOrderNotifications } from "./hooks/useOrderNotifications";
export { useOrderChat, type ChatMessageNotification } from "./hooks/useOrderChat";

// Types
export interface OrderNotification {
  type: "ORDER_STATUS" | "NEW_ORDER" | "ORDER_ASSIGNED" | "ORDER_UPDATE" | "ORDER_STATUS_CHANGED";
  notificationId?: number;
  orderStatus?: string;
  orderId: number;
  message: string;
  data: any;
}
