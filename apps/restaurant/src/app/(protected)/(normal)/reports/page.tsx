'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from '@repo/ui/motion';
import { useBottomNav } from '@/app/(protected)/(normal)/context/BottomNavContext';
import { sileo } from '@/components/DynamicIslandToast';
import { reportApi } from '@repo/api';
import { orderReportCsv } from '@/features/reports/orderReportExport';
import { format } from 'date-fns';

import ReportHeader, { ReportTab } from '@/features/reports/components/ReportHeader';
import DashboardReport from '@/features/reports/components/DashboardReport';
import RevenueReport from '@/features/reports/components/RevenueReport';
import OrdersReport from '@/features/reports/components/OrdersReport';
import MenuReport from '@/features/reports/components/MenuReport';
import ReviewsReport from '@/features/reports/components/ReviewsReport';

import {
  useReportDates,
  useDashboardReport,
  useRevenueReport,
  useOrdersReport,
  useMenuReport,
  useReviewsReport
} from '@/features/reports/hooks';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('dashboard');
  const exporting = useRef(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { setIsVisible } = useBottomNav();
  const lastScrollY = useRef(0);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const currentScrollY = container.scrollTop;
      const diff = currentScrollY - lastScrollY.current;
      lastScrollY.current = currentScrollY;

      if (Math.abs(diff) < 3) return;

      if (diff > 5 && currentScrollY > 20) {
        setIsVisible(false);
      } else if (diff < -5) {
        setIsVisible(true);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      setIsVisible(true);
    };
  }, [setIsVisible, activeTab]);

  // Date range management with hydration safety
  const {
    startDate,
    endDate,
    isMounted,
    handleDateChange
  } = useReportDates();

  // Fetch data based on active tab
  const dashboardQuery = useDashboardReport({
    startDate,
    endDate,
    enabled: activeTab === 'dashboard'
  });

  const revenueQuery = useRevenueReport({
    startDate,
    endDate,
    enabled: activeTab === 'revenue'
  });

  const ordersQuery = useOrdersReport({
    startDate,
    endDate,
    enabled: activeTab === 'orders'
  });

  const menuQuery = useMenuReport({
    enabled: activeTab === 'menu'
  });

  const reviewsQuery = useReviewsReport({
    enabled: activeTab === 'reviews'
  });

  const activeQuery = {
    dashboard: dashboardQuery,
    revenue: revenueQuery,
    orders: ordersQuery,
    menu: menuQuery,
    reviews: reviewsQuery,
  }[activeTab];
  const isLoading = activeQuery.isLoading;

  const handleExport = async () => {
    if (exporting.current) return;
    exporting.current = true;
    try {
      if (!startDate || !endDate || endDate < startDate || endDate.getTime() - startDate.getTime() > 31 * 86400000) {
        throw new Error('Vui lòng chọn khoảng ngày không quá 31 ngày');
      }
      const response = await reportApi.getOrdersReport(startDate.toISOString(), endDate.toISOString());
      const orders = response.data;
      if (!Array.isArray(orders)) throw new Error('Dữ liệu báo cáo không hợp lệ');
      const csv = orderReportCsv(orders);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `eatzy-orders-${format(startDate, 'yyyy-MM-dd')}-${format(endDate, 'yyyy-MM-dd')}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      sileo.success({ title: `Đã xuất CSV chi tiết ${orders.length} đơn` });
    } catch (error) {
      sileo.error({ title: error instanceof Error ? error.message : 'Không thể xuất CSV chi tiết đơn' });
    } finally { exporting.current = false; }
  };

  const renderContent = () => {
    if (activeQuery.error) {
      const message = (activeQuery.error as { message?: string }).message || 'Vui lòng thử lại.';
      return (
        <div role="alert" className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8 text-center">
          <h2 className="text-xl font-semibold">Không tải được báo cáo</h2>
          <p className="text-gray-500">{message}</p>
          <button type="button" onClick={() => void activeQuery.refetch()} disabled={activeQuery.isFetching}
            className="rounded-full bg-lime-500 px-6 py-3 font-semibold disabled:opacity-50">
            {activeQuery.isFetching ? 'Đang tải lại...' : 'Thử lại'}
          </button>
        </div>
      );
    }
    if (isLoading) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center min-h-[400px]"
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-lime-100 border-t-lime-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-lime-500/20 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-400 font-medium mt-6 animate-pulse">Đang phân tích dữ liệu...</p>
        </motion.div>
      );
    }

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'dashboard' && dashboardQuery.data && (
            <DashboardReport data={dashboardQuery.data} />
          )}
          {activeTab === 'revenue' && revenueQuery.data && (
            <RevenueReport data={revenueQuery.data} />
          )}
          {activeTab === 'orders' && ordersQuery.data && (
            <OrdersReport data={ordersQuery.data} />
          )}
          {activeTab === 'menu' && menuQuery.data && (
            <MenuReport data={menuQuery.data} />
          )}
          {activeTab === 'reviews' && reviewsQuery.data && (
            <ReviewsReport data={reviewsQuery.data} />
          )}
        </motion.div>
      </AnimatePresence>
    );
  };

  // Don't render until client-mounted and dates initialized
  if (!isMounted || !startDate || !endDate) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-lime-100 border-t-lime-500 animate-spin" />
          <p className="text-gray-400 font-medium">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Scrollable View */}
      <div className="h-screen flex flex-col bg-[#F7F7F7] overflow-hidden md:hidden">
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 py-0 relative bg-[#F7F7F7] no-scrollbar pb-32"
        >
          <ReportHeader
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
            onExport={handleExport}
          />
          <div className="relative min-h-[600px]">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* Desktop Layout (100% Unchanged) */}
      <div className="hidden md:block min-h-screen bg-white p-8">
        <div className="max-w-[1600px] mx-auto">
          <ReportHeader
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
            onExport={handleExport}
          />
          <div className="relative min-h-[600px]">
            {renderContent()}
          </div>
        </div>
      </div>
    </>
  );
}
