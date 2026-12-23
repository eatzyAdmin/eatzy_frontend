'use client';

import { Users, ShoppingBag, BadgeDollarSign } from "@repo/ui/icons";
import { MetricCard } from "./MetricCard";

interface DashboardStatsProps {
  stats: {
    totalCustomers: number;
    userGrowth: number | null;
    totalOrders: number;
    todayOrders: number;
    orderGrowth: number | null;
    totalRevenue: number;
    revenueGrowth: number | null;
  };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="relative h-[250px] md:h-[300px] xl:h-[220px]">
      {/* Card 3: Khách hàng */}
      <div className="absolute top-8 left-0 right-0 transform scale-90 opacity-40 z-0">
        <MetricCard
          label="Khách hàng"
          value={stats.totalCustomers.toString()}
          subValue="Khách đã tạo đơn, toàn thời gian"
          trend={stats.userGrowth}
          color="purple"
          icon={Users}
        />
      </div>
      {/* Card 2: Đơn hàng */}
      <div className="absolute top-4 left-0 right-0 transform scale-95 opacity-70 z-10 transition-transform hover:translate-y-[-10px]">
        <MetricCard
          label="Tổng đơn hàng"
          value={stats.totalOrders.toString()}
          subValue={`${stats.todayOrders} đơn hôm nay · % so với hôm qua`}
          trend={stats.orderGrowth}
          color="orange"
          icon={ShoppingBag}
        />
      </div>
      {/* Card 1: Doanh thu */}
      <div className="relative z-20 transition-transform hover:translate-y-[-5px]">
        <MetricCard
          label="GMV đơn đã quyết toán"
          value={new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', notation: "compact" }).format(stats.totalRevenue)}
          subValue="Toàn thời gian · % GMV hôm nay so với hôm qua"
          trend={stats.revenueGrowth}
          color="blue"
          icon={BadgeDollarSign}
        />
      </div>
    </div>
  );
}
