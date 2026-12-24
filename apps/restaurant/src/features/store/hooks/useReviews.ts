'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewApi, ReviewDTO } from '@repo/api';
import { sileo } from '@/components/DynamicIslandToast';
import { useReviewsReport } from '@/features/reports/hooks/useReviewsReport';

// ======== Query Keys ========

export const reviewKeys = {
  all: ['reviews'] as const,
  myRestaurant: () => [...reviewKeys.all, 'my-restaurant'] as const,
  byId: (id: number) => [...reviewKeys.all, 'detail', id] as const,
};

// ======== Types ========

export interface UseMyRestaurantReviewsResult {
  reviews: ReviewDTO[];
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
  // Stats
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    oneStar: number;
    twoStar: number;
    threeStar: number;
    fourStar: number;
    fiveStar: number;
  };
  unrepliedCount: number;
}

// ======== Hooks ========

/**
 * Hook to fetch reviews for current owner's restaurant
 */
export function useMyRestaurantReviews(): UseMyRestaurantReviewsResult {
  const summary = useReviewsReport();
  const query = useQuery({
    queryKey: reviewKeys.myRestaurant(),
    queryFn: async () => {
      const response = await reviewApi.getMyRestaurantReviews();
      if (response.statusCode === 200 && response.data) {
        return Array.isArray(response.data.result) ? response.data.result : [];
      }
      throw new Error(response.message || 'Failed to fetch reviews');
    },
    staleTime: 2000,
    refetchInterval: 2000,
    gcTime: 10 * 60 * 1000,
  });

  const reviews = query.data || [];

  // The list is one bounded page. Overall scores must come from the full-dataset aggregate.
  const totalReviews = summary.data?.totalReviews ?? 0;
  const averageRating = summary.data?.averageRating ?? 0;

  const ratingDistribution = {
    oneStar: summary.data?.ratingDistribution.oneStar ?? 0,
    twoStar: summary.data?.ratingDistribution.twoStar ?? 0,
    threeStar: summary.data?.ratingDistribution.threeStar ?? 0,
    fourStar: summary.data?.ratingDistribution.fourStar ?? 0,
    fiveStar: summary.data?.ratingDistribution.fiveStar ?? 0,
  };

  const unrepliedCount = reviews.filter(r => !r.reply).length;

  return {
    reviews,
    isLoading: query.isLoading || summary.isLoading,
    isFetching: query.isFetching || summary.isFetching,
    error: query.error || summary.error,
    refetch: () => { void query.refetch(); void summary.refetch(); },
    totalReviews,
    averageRating,
    ratingDistribution,
    unrepliedCount,
  };
}

/**
 * Hook to reply to a review
 */
export function useReplyToReview() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ reviewId, reply, replySource }: { reviewId: number; reply: string; replySource?: 'MANUAL' | 'AI_ASSISTED' }) => {
      const response = await reviewApi.replyToReview(reviewId, reply, replySource) as unknown as { statusCode: number; data?: unknown; message?: string };
      if (response.statusCode !== 200) {
        throw new Error(response.message || 'Failed to reply to review');
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      sileo.success({
        title: 'Reply sent successfully!',
      });
    },
    onError: (error: Error) => {
      sileo.error({
        title: 'Unable to send reply',
        description: error.message,
      });
    },
  });

  return {
    replyToReview: mutation.mutateAsync,
    isReplying: mutation.isPending,
    error: mutation.error,
  };
}
