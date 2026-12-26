'use client';

import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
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

// ======== Fetching ========

const PAGE_SIZE = 100; // the server maximum
const PARALLEL_PAGES = 4;

async function fetchReviewPage(page: number) {
  const response = await reviewApi.getMyRestaurantReviews(page, PAGE_SIZE);
  if (response.statusCode === 200 && response.data) return response.data;
  throw new Error(response.message || 'Failed to fetch reviews');
}

/** Everything after the newest page, a few requests at a time. */
async function fetchOlderReviews(total: number) {
  const older: ReviewDTO[] = [];
  const lastPage = Math.ceil(total / PAGE_SIZE);
  for (let next = 2; next <= lastPage; next += PARALLEL_PAGES) {
    const count = Math.min(PARALLEL_PAGES, lastPage - next + 1);
    const pages = await Promise.all(Array.from({ length: count }, (_, i) => fetchReviewPage(next + i)));
    pages.forEach(p => older.push(...p.result));
  }
  return older;
}

// ======== Hooks ========

/**
 * Hook to fetch all reviews for current owner's restaurant, newest first.
 * Search and filters run on the client, so older pages are loaded too. Only the newest page is polled.
 */
export function useMyRestaurantReviews(): UseMyRestaurantReviewsResult {
  const summary = useReviewsReport();
  // Overall scores come from the full-dataset aggregate, not from the pages loaded so far.
  const totalReviews = summary.data?.totalReviews ?? 0;

  const query = useQuery({
    queryKey: reviewKeys.myRestaurant(),
    queryFn: async () => (await fetchReviewPage(1)).result,
    staleTime: 2000,
    refetchInterval: 2000,
    gcTime: 10 * 60 * 1000,
  });

  // A new review pushes one item from the newest page to page 2, so the total is part of the key.
  const older = useQuery({
    queryKey: [...reviewKeys.myRestaurant(), 'older', totalReviews],
    queryFn: () => fetchOlderReviews(totalReviews),
    enabled: totalReviews > PAGE_SIZE,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // The newest copy wins when a review is on both sides of the page boundary.
  const reviews = useMemo(
    () => Array.from(new Map([...(older.data ?? []), ...(query.data ?? [])].map(r => [r.id, r])).values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id),
    [older.data, query.data]
  );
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
    isFetching: query.isFetching || older.isFetching || summary.isFetching,
    error: query.error || older.error || summary.error,
    refetch: () => {
      void query.refetch();
      void summary.refetch();
      if (totalReviews > PAGE_SIZE) void older.refetch();
    },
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
