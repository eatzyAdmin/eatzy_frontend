'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { orderApi } from '@repo/api';
import { OrderHistoryItem } from '@repo/types';
import { mapOrderResponseToOrderHistoryItem } from './useOrderDetail';

/**
 * Hook to fetch order history for the current restaurant
 * Uses infinite query pattern like usePromotions for server-side pagination
 * 
 * @param search - Search term for order ID or customer name  
 * @param filterStr - Filter string in Spring Filter format
 */
export function useOrderHistory(search?: string, filterStr?: string) {
    const {
        data,
        isLoading,
        error,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useInfiniteQuery({
        queryKey: ['restaurant-order-history', search, filterStr],
        queryFn: async ({ pageParam = 1 }) => {
            const params: any = {
                page: pageParam,
                size: 15
            };

            // Build filter string
            let filter = filterStr || '';
            if (search) {
                // Search by order ID OR customer name
                // Using Spring Filter syntax: (id ~ 'search' or customer.name ~ 'search')
                const searchFilter = `(id ~ '${search}' or customer.name ~ '${search}')`;
                filter = filter ? `${filter} and ${searchFilter}` : searchFilter;
            }

            if (filter) {
                params.filter = filter;
            }

            const response = await orderApi.getMyRestaurantOrders(params);
            const result = response.data?.result || [];
            const meta = response.data?.meta;

            return {
                items: result.map(mapOrderResponseToOrderHistoryItem) as OrderHistoryItem[],
                nextPage: meta && meta.page < meta.pages ? meta.page + 1 : undefined,
                total: meta?.total || 0,
                pages: meta?.pages || 0
            };
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) => lastPage.nextPage,
        // New rows come in while the page is open. Every loaded page is read again, so not on a timer further down
        staleTime: 0,
        refetchInterval: (query) => ((query.state.data?.pages.length ?? 0) > 3 ? false : 15_000),
        refetchOnWindowFocus: true,
    });

    // Flatten all pages into single array
    const orders = data?.pages.flatMap(page => page.items) || [];

    return {
        orders,
        isLoading,
        isFetchingNextPage,
        hasNextPage: hasNextPage ?? false,
        fetchNextPage,
        error,
        refetch,
        total: data?.pages[0]?.total || 0,
        pages: data?.pages[0]?.pages || 0
    };
}
