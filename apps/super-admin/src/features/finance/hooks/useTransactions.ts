import { useInfiniteQuery } from '@tanstack/react-query';
import { walletApi } from '@repo/api';
import { ResultPaginationDTO, WalletTransactionResponse } from '@repo/types';

interface UseTransactionsProps {
  searchTerm?: string;
  filter?: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  pageSize?: number;
}

export const useTransactions = ({
  searchTerm,
  filter,
  sortField,
  sortDirection,
  pageSize = 10,
}: UseTransactionsProps = {}) => {
  return useInfiniteQuery({
    queryKey: ['transactions', searchTerm, filter, sortField, sortDirection, pageSize],
    queryFn: async ({ pageParam = 1 }) => {
      const params: any = {
        page: pageParam,
        size: pageSize,
      };

      if (searchTerm?.trim()) params.search = searchTerm.trim();
      if (filter) params.filter = filter;

      if (sortField) {
        params.sort = `${sortField},${sortDirection || 'desc'}`;
      } else {
        params.sort = 'createdAt,desc';
      }

      const res = await walletApi.getAllTransactions(params);

      return (res.data ?? {
        result: [],
        meta: {
          page: 1,
          pageSize: pageSize,
          pages: 0,
          total: 0,
        },
      }) as ResultPaginationDTO<WalletTransactionResponse[]>;
    },
    getNextPageParam: (lastPage) => {
      const { meta } = lastPage;
      if (!meta) return undefined;
      return meta.page < meta.pages ? meta.page + 1 : undefined;
    },
    initialPageParam: 1,
    // New rows come in while the page is open. Every loaded page is read again, so not on a timer further down
    staleTime: 0,
    refetchInterval: (query) => ((query.state.data?.pages.length ?? 0) > 3 ? false : 15_000),
    refetchOnWindowFocus: true,
  });
};
