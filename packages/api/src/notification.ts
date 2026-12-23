import { http } from "./http";
import type { IBackendRes } from "../../types/src";

export interface InboxNotification {
  id: number;
  notification: {
    notificationId: number;
    type: string;
    message: string;
    timestamp: string;
    destination: string;
    orderId?: number;
    orderStatus?: string;
    title?: string;
    severity?: string;
    data?: unknown;
  };
  createdAt: string;
  readAt: string | null;
}
export interface NotificationPage {
  items: InboxNotification[];
  nextBeforeId: number | null;
  hasMore: boolean;
}

export const notificationApi = {
  list: (beforeId?: number, size = 50) =>
    http.get<IBackendRes<NotificationPage>>("/api/v1/notifications", {
      params: { beforeId, size },
    }) as unknown as Promise<IBackendRes<NotificationPage>>,
  // 204 has no envelope/body. Ownership is derived from the bearer session.
  markRead: (id: number) =>
    http.put(`/api/v1/notifications/${id}/read`).then(() => undefined),
  markAllRead: () => http.put("/api/v1/notifications/read-all").then(() => undefined),
};
