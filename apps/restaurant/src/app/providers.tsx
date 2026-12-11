"use client";
import { useState, useSyncExternalStore } from "react";
import { getAccessToken, subscribeAccessToken } from "@repo/api";
import { InboxRefreshBridge, SocketProvider } from "@repo/socket";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider, LoadingProvider, NotificationProvider, SwipeConfirmationProvider } from "@repo/ui";
import { AuthInitializer } from "@/features/auth/components/AuthInitializer";
import { Toaster } from "@/components/DynamicIslandToast";

export default function Providers({ children }: { children: React.ReactNode }) {
  const devHost = typeof window === "undefined" ? "localhost" : window.location.hostname;
  const WS_URL = process.env.NEXT_PUBLIC_WS_URL || (process.env.NODE_ENV === "development"
    ? `http://${devHost}:8080/ws`
    : "https://eatzy-be.hoanduong.net/ws");
  const token = useSyncExternalStore(subscribeAccessToken, getAccessToken, () => null);
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        // Retry failed requests once (except 401s which are handled by useAuth/Interceptor)
        retry: 1,
        // Data is fresh for 1 minute by default
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LoadingProvider>
          <NotificationProvider>
            <SwipeConfirmationProvider>
              <SocketProvider url={WS_URL} token={token}>
                <InboxRefreshBridge />
                <AuthInitializer />
                {children}
              </SocketProvider>
              <Toaster />
            </SwipeConfirmationProvider>
          </NotificationProvider>
        </LoadingProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
