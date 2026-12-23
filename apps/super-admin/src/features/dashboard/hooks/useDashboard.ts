'use client';

import { useQuery } from '@tanstack/react-query';
import { orderApi, type AdminDashboardStats } from '@repo/api';
import { useAuthStore } from '@repo/store';

export type DashboardStats = AdminDashboardStats;
const EMPTY: DashboardStats = {
  totalRevenue: 0, todayRevenue: 0, revenueGrowth: null, totalOrders: 0,
  todayOrders: 0, orderGrowth: null, activeOrders: 0, completedOrders: 0,
  totalCustomers: 0, totalRestaurants: 0, activeDrivers: 0,
  userGrowth: null, averageOrderValue: 0,
};
export function useDashboard() {
  const userId = useAuthStore(state => state.user?.id);
  const query = useQuery({
    queryKey: ['admin-dashboard', userId], enabled: !!userId,
    queryFn: async () => {
      const response = await orderApi.getAdminDashboard();
      if (!response.data?.stats || response.data.timezone !== 'Asia/Ho_Chi_Minh') {
        throw new Error('Invalid dashboard response');
      }
      return response.data;
    },
    staleTime: 5000, refetchInterval: 5000, refetchOnWindowFocus: true,
  });
  return {
    stats: query.data?.stats ?? EMPTY,
    revenueChartData: query.data?.revenueChartData ?? [],
    orderTrendData: query.data?.orderTrendData ?? [],
    topRestaurants: query.data?.topRestaurants ?? [],
    recentActivities: query.data?.recentActivities ?? [],
    isLoading: query.isPending, error: query.error,
  };
}
