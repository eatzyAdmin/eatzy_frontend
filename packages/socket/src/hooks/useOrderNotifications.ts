"use client";
import { useEffect } from "react";
import { useSocket } from "../SocketProvider";

/**
 * Hook to subscribe to user-specific order notifications.
 * Works for Customers (order updates), Restaurants (new orders), and Drivers (assignments).
 * 
 * @param onReceive Callback function when a notification is received
 */
export function useOrderNotifications<T = unknown>(onReceive: (data: T) => void, onConnected?: () => void) {
  const { connected, subscribe } = useSocket();

  useEffect(() => {
    return subscribe("/user/queue/orders", onReceive);
  }, [subscribe, onReceive]);

  useEffect(() => {
    if (connected) onConnected?.();
  }, [connected, onConnected]);

  return { connected };
}
