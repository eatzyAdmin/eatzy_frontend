'use client';

import { useMemo } from 'react';
import { useRevenueReport } from '@/features/reports/hooks/useRevenueReport';

/** Net restaurant revenue of today, and its change against the same report for yesterday. */
export function useTodayEarnings() {
  const { startDate, endDate } = useMemo(() => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    return { startDate, endDate };
  }, []);

  const { data, isLoading, error } = useRevenueReport({ startDate, endDate });

  // The report has one row per day, oldest first: yesterday, then today.
  const today = data.at(-1)?.netRevenue ?? 0;
  const yesterday = data.length > 1 ? data.at(-2)!.netRevenue : 0;

  return {
    todayEarnings: today,
    changePercent: yesterday > 0 ? ((today - yesterday) / yesterday) * 100 : null,
    isLoading,
    isError: !!error,
  };
}
