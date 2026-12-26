// Review types

export interface ReviewDTO {
  id: number;
  order: {
    id: number;
  };
  customer: {
    id: number;
    name: string;
  };
  reviewTarget: 'restaurant' | 'driver';
  targetName: string;
  rating: number;
  comment: string | null; // null when the customer only gave stars
  reply: string | null;
  createdAt: string;
}

export interface ReviewReplyRequest {
  id: number;
  reply: string;
  /** AI_ASSISTED khi chủ quán gửi từ nháp do Cố vấn AI soạn. */
  replySource?: 'MANUAL' | 'AI_ASSISTED';
}

export interface CreateReviewRequest {
  order: { id: number };
  reviewTarget: 'restaurant' | 'driver';
  rating: number;
  comment: string;
}

// Display format for UI (renamed to avoid conflict with restaurant.Review)
export interface ReviewDisplayItem {
  id: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  date: string;
  content: string;
  reply?: string | null;
}
