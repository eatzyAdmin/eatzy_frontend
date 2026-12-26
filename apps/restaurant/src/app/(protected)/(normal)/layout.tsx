'use client';

import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from '@repo/ui/motion';
import {
  ShoppingCart,
  UtensilsCrossed,
  History,
  Star,
  Store,
  Wallet,
  User,
  LogOut,
  BarChart3,
  Sparkles,
  Package,
} from '@repo/ui/icons';
import RestaurantNavItem from '../../../components/RestaurantNavItem';
import BottomNav from '../../../components/BottomNav';
import { NotificationInboxButton, ProfileShimmer, NavItemShimmer, useSwipeConfirmation } from '@repo/ui';
import { notificationApi } from '@repo/api';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { useLogout } from '../../../features/auth/hooks/useLogout';

const restaurantMenuItems = [
  { id: 'orders', icon: ShoppingCart, text: 'Đơn hàng' },
  { id: 'menu', icon: UtensilsCrossed, text: 'Thực đơn' },
  { id: 'history', icon: History, text: 'Lịch sử đơn hàng' },
  { id: 'reviews', icon: Star, text: 'Đánh giá' },
  { id: 'store', icon: Store, text: 'Cửa hàng' },
  { id: 'reports', icon: BarChart3, text: 'Báo cáo' },
  { id: 'advisor', icon: Sparkles, text: 'Cố vấn AI' },
  { id: 'inventory', icon: Package, text: 'Kho & vận hành' },
  { id: 'wallet', icon: Wallet, text: 'Ví cửa hàng' }
];

import { NormalLoadingProvider, useNormalLoading, NormalLoadingOverlay } from './context/NormalLoadingContext';
import { useMobileExitGuard } from '../../../hooks/useMobileExitGuard';

function RestaurantLayoutContent({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { confirm } = useSwipeConfirmation();
  const { startLoading } = useNormalLoading();
  useMobileExitGuard();
  const [activeSection, setActiveSection] = useState('orders');
  const [navHovered, setNavHovered] = useState(false);
  const { user, isLoading: isAuthLoading } = useAuth();
  const { handleLogout: performLogout } = useLogout();

  // Update active section based on pathname
  useEffect(() => {
    const currentPath = pathname.split('/').pop();
    if (currentPath && restaurantMenuItems.some(item => item.id === currentPath)) {
      setActiveSection(currentPath);
    }
  }, [pathname]);

  const handleSectionChange = (sectionId: string) => {
    if (sectionId === 'logout') {
      confirm({
        title: 'Đăng xuất',
        description: 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?',
        confirmText: 'Đăng xuất',
        onConfirm: async () => {
          startLoading();
          performLogout();
        }
      });
    } else {
      const targetPath = `/${sectionId}`;
      if (!pathname.endsWith(sectionId)) {
        setActiveSection(sectionId);
        router.push(targetPath);
      }
    }
  };

  const handleProfileClick = () => {
    if (!pathname.endsWith('/profile')) {
      router.push('/profile');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7F7] md:bg-gray-50">
      <div
        className={`nav-container liquid-glass-container hidden md:flex rounded-3xl flex-col transition-all duration-500 ease-out backdrop-blur-sm shadow-2xl ${navHovered ? "w-72 top-6" : "w-20 top-24"
          } fixed bottom-24 left-6 z-50 overflow-hidden`}
        style={{
          background: navHovered
            ? "linear-gradient(135deg, rgba(120, 200, 65, 0.15) 0%, rgba(180, 229, 13, 0.1) 50%, rgba(120, 200, 65, 0.08) 100%)"
            : "linear-gradient(135deg, rgba(120, 200, 65, 0.2) 0%, rgba(180, 229, 13, 0.15) 100%)",
          boxShadow: navHovered
            ? "0 25px 45px rgba(0, 0, 0, 0.15), 0 0 80px rgba(120, 200, 65, 0.1)"
            : "0 15px 25px -10px rgba(0,0,0,0.12), 0 0 20px -10px rgba(120,200,65,0.08)",
        }}
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
      >
        {/* Animated liquid background */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none transition-opacity duration-700"
          style={{
            background: `
                radial-gradient(circle at 20% 20%, rgba(120, 200, 65, 0.3) 0%, transparent 50%),
                radial-gradient(circle at 80% 80%, rgba(180, 229, 13, 0.2) 0%, transparent 50%),
                radial-gradient(circle at 40% 60%, rgba(120, 200, 65, 0.1) 0%, transparent 50%)
              `,
            filter: "blur(1px)",
            transform: navHovered ? "scale(1.1) rotate(2deg)" : "scale(1)",
            transition: "transform 0.8s ease-out",
          }}
        />

        {/* Profile section */}
        {isAuthLoading ? (
          <ProfileShimmer expanded={navHovered} />
        ) : (
          <motion.div
            className="profile-section relative flex items-center p-6 border-b border-white/30 cursor-pointer group transition-all duration-300 liquid-glass-nav-item shadow-[inset_0_0_12px_8px_rgba(255,255,255,0.1)]"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)",
            }}
            onClick={handleProfileClick}
            layoutId="profile-section"
          >
            <div
              className="absolute inset-0 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(120, 200, 65, 0.1) 100%)",
                backdropFilter: "blur(10px)",
              }}
            />

            {navHovered ? (
              <>
                <motion.div
                  className="relative h-12 w-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-[inset_0_0_12px_8px_rgba(255,255,255,0.3)]"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)",
                    backdropFilter: "blur(15px)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                  }}
                  layoutId="profile-avatar"
                >
                  <User size={22} className="text-gray-700 drop-shadow-sm" />
                </motion.div>
                <div className="relative ml-4 overflow-hidden">
                  <motion.p
                    layoutId="profile-name"
                    className="font-semibold text-sm text-gray-800 tracking-wide drop-shadow-sm whitespace-nowrap overflow-hidden text-ellipsis"
                  >
                    {user?.name || "Nhà hàng"}
                  </motion.p>
                  <motion.p
                    layoutId="profile-email"
                    className="text-xs text-gray-600 drop-shadow-sm tracking-wide whitespace-nowrap overflow-hidden text-ellipsis"
                  >
                    {user?.email || "Chưa đăng nhập"}
                  </motion.p>
                </div>
              </>
            ) : (
              <motion.div
                className="relative h-12 w-12 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300 shadow-[inset_0_0_12px_8px_rgba(255,255,255,0.3)]"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)",
                  backdropFilter: "blur(15px)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                }}
              >
                <User size={22} className="text-gray-700 drop-shadow-sm" />
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Navigation items */}
        <div className="relative min-h-0 flex-1 py-6 px-3 overflow-y-auto">
          <div className={`mb-4 ${navHovered ? "px-4" : "text-center"}`}>
            <p className="text-xs text-gray-600 uppercase font-medium mb-3 drop-shadow-sm whitespace-nowrap overflow-hidden tracking-wider">
              {navHovered ? "Quản lý nhà hàng" : "QL"}
            </p>
          </div>

          {isAuthLoading ? (
            Array.from({ length: restaurantMenuItems.length }, (_, index) => (
              <NavItemShimmer
                key={`shimmer-${index}`}
                expanded={navHovered}
                index={index}
              />
            ))
          ) : (
            restaurantMenuItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <RestaurantNavItem
                  key={item.id}
                  icon={
                    <IconComponent
                      size={20}
                      className="text-gray-600"
                      strokeWidth={2.3}
                    />
                  }
                  text={item.text}
                  expanded={navHovered}
                  active={activeSection === item.id}
                  onClick={() => handleSectionChange(item.id)}
                  className=""
                />
              );
            })
          )}
        </div>

        {/* Bottom section - Logout */}
        <div
          className="relative shrink-0 p-4 border-t border-white/30"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)",
          }}
        >
          {isAuthLoading ? (
            <NavItemShimmer
              expanded={navHovered}
              index={restaurantMenuItems.length}
            />
          ) : (
            <RestaurantNavItem
              icon={
                <LogOut size={20} className="text-gray-600" strokeWidth={2.3} />
              }
              text="Đăng xuất"
              expanded={navHovered}
              active={false}
              onClick={() => handleSectionChange('logout')}
              className="logout-item"
            />
          )}
        </div>
      </div >

      <div className="flex-1 ml-0 md:ml-28 pb-0 md:pb-0 flex flex-col overflow-x-hidden max-w-full">
        <header className="flex shrink-0 items-center gap-3 border-b border-gray-200/60 bg-white/70 px-4 py-2.5 backdrop-blur-md md:contents">
          {user?.id && (
            <NotificationInboxButton
              key={user.id}
              source={notificationApi}
              className="relative h-10 w-10 rounded-2xl border-gray-200/70 bg-gray-50 text-gray-700 hover:bg-gray-100 md:fixed md:bottom-8 md:left-8 md:z-[60] md:h-14 md:w-14 md:rounded-[24px] md:bg-white/90 md:shadow-lg md:backdrop-blur-md"
            />
          )}
          <span className="font-anton text-2xl tracking-tight text-gray-600 md:hidden">my.<span className="text-gray-900">Eatzy</span></span>
        </header>
        <div className="flex-1 overflow-x-hidden max-w-full">{children}</div>
        <BottomNav />
      </div>
    </div >
  );
}

import { BottomNavProvider } from './context/BottomNavContext';

export default function NormalLayout({ children }: { children: ReactNode }) {
  return (
    <NormalLoadingProvider>
      <BottomNavProvider>
        <div className="relative">
          <RestaurantLayoutContent>{children}</RestaurantLayoutContent>
          <NormalLoadingOverlay />
        </div>
      </BottomNavProvider>
    </NormalLoadingProvider>
  );
}
