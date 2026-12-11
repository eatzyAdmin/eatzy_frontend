"use client";
import React, { Suspense, useSyncExternalStore } from "react";
import { SocketProvider, InboxRefreshBridge } from "@repo/socket";
import { sileo } from "@/components/DynamicIslandToast";
import { getAccessToken, subscribeAccessToken } from "@repo/api";
import { GlobalMessageSubscriber } from "./GlobalMessageSubscriber";

/**
 * Socket Initializer for the Customer Application.
 * Provides the shared SocketProvider with the customer's current token and backend URL.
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
        console.info("⚡ [Customer] WebSocket connected to " + WS_URL);
        if (isWarningShown.current) {
          sileo.clear();
          isWarningShown.current = false;
          sileo.success({
            title: "Đã kết nối",
            description: "Hệ thống thời gian thực đã hoạt động trở lại.",
            duration: 3000,
          });
        }
      }}
      onDisconnect={() => {
        if (!isWarningShown.current) {
          sileo.warning({
            title: "Mất kết nối thời gian thực",
            description: "Đang thử kết nối lại...",
            duration: 0,
          });
          isWarningShown.current = true;
        }
      }}
      onStompError={(frame: any) => {
        console.error("STOMP Error:", frame);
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
