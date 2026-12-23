"use client";
import React, { Suspense, useSyncExternalStore } from "react";
import { SocketProvider, InboxRefreshBridge } from "@repo/socket";
import { sileo } from "@/components/DynamicIslandToast";
import { getAccessToken, subscribeAccessToken } from "@repo/api";
import { GlobalMessageSubscriber } from "./GlobalMessageSubscriber";

/**
 * Socket Initializer for the Driver Application.
 * Provides the shared SocketProvider with the driver's current token and backend URL.
 */
export function SocketInitializer({ children }: { children: React.ReactNode }) {
  const token = useSyncExternalStore(subscribeAccessToken, getAccessToken, () => null);
  const isWarningShown = React.useRef(false);

  // WebSocket connects through API Gateway → routed to eatzy-communication-service
  const devHost = typeof window === "undefined" ? "localhost" : window.location.hostname;
  const WS_URL = process.env.NEXT_PUBLIC_WS_URL || (process.env.NODE_ENV === "development" ? `http://${devHost}:8080/ws` : "https://eatzy-be.hoanduong.net/ws");

  return (
    <SocketProvider
      url={WS_URL}
      token={token}
      onConnect={() => {
        console.info("⚡ WebSocket connected to " + WS_URL);
        // Clear any persistent warning toasts when connection is restored
        if (isWarningShown.current) {
          sileo.clear();
          isWarningShown.current = false;
          
          sileo.success({
            title: "Connection Restored",
            description: "Real-time system is back online.",
            duration: 3000,
          });
        }
      }}
      onDisconnect={() => {
        // Only show the warning once to avoid spamming
        if (!isWarningShown.current) {
          sileo.warning({
            title: "Real-time connection lost",
            description: "Reconnecting... please keep the app open.",
            duration: 0, // 0 means it won't auto-close
          });
          isWarningShown.current = true;
        }
      }}
      onStompError={(frame) => {
        console.error("STOMP Error:", frame);
        sileo.error({
          title: "Connection Error",
          description: "Unable to sync real-time data. Retrying...",
          duration: 5000,
        });
      }}
    >
      <Suspense fallback={null}>
        <InboxRefreshBridge />
        <GlobalMessageSubscriber />
      </Suspense>
      {children}
    </SocketProvider>
  );
}
