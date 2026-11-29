'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { voucherApi } from '@repo/api';
import { Voucher, CreateVoucherDto } from '@repo/types';
import { useNotification } from '@repo/ui';

export function usePromotions(search?: string, filterStr?: string) {
  const queryClient = useQueryClient();
  const { showNotification } = useNotification();

  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ['promotions', search, filterStr],
    queryFn: async ({ pageParam = 1 }) => {
      const params: any = {
        page: pageParam,
        size: 15
      };

      let filter = filterStr || '';
      if (search) {
        const searchFilter = `(code ~ '${search}' or description ~ '${search}')`;
        filter = filter ? `${filter} and ${searchFilter}` : searchFilter;
      }

      if (filter) {
        params.filter = filter;
      }

      const res = await voucherApi.getAllVouchers(params);
      const result = res.data?.result || [];
      const meta = res.data?.meta;

      return {
        items: result as Voucher[],
        nextPage: meta && meta.page < meta.pages ? meta.page + 1 : undefined,
        total: meta?.total || 0,
        pages: meta?.pages || 0
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });

  const promotions = data?.pages.flatMap(page => page.items) || [];

  const createMutation = useMutation({
    mutationFn: (data: CreateVoucherDto) => voucherApi.createVoucher(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      showNotification({ message: 'Campaign created successfully', type: 'success', format: "Campaign has been created." });
    },
    onError: (err: any) => {
      showNotification({ message: err.message || 'Failed to create campaign', type: 'error', format: `${err.message}` });
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateVoucherDto) => voucherApi.updateVoucher(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      showNotification({ message: 'Campaign updated successfully', type: 'success', format: "Campaign has been updated." });
    },
    onError: (err: any) => {
      showNotification({ message: err.message || 'Failed to update campaign', type: 'error', format: `${err.message}` });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => voucherApi.deleteVoucher(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      showNotification({ message: 'Campaign deactivated successfully', type: 'success', format: "Campaign and usage history have been retained." });
    },
    onError: (err: any) => {
      showNotification({ message: err.message || 'Failed to deactivate campaign', type: 'error', format: `${err.message}` });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => voucherApi.toggleVoucherActive(id),
    onSuccess: () => {
      showNotification({ message: 'Status updated successfully', type: 'success', format: "Status has been updated." });
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
    onError: (err: any) => {
      showNotification({ message: err.message || 'Failed to update status', type: 'error', format: `${err.message}` });
    }
  });

  return {
    promotions,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
    refetch,
    createPromotion: createMutation.mutateAsync,
    updatePromotion: updateMutation.mutateAsync,
    deletePromotion: deleteMutation.mutateAsync,
    togglePromotion: toggleMutation.mutateAsync,
    isActionLoading: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending || toggleMutation.isPending
  };
}
