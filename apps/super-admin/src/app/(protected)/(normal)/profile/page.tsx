'use client';

import { authApi } from '@repo/api';
import { ChangePasswordForm } from '@repo/ui';
import { motion } from '@repo/ui/motion';
import { useSyncExternalStore } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';

const never = () => () => {};

export default function ProfilePage() {
  const { user: known } = useAuth();
  // Who is signed in is remembered in the browser: the server renders the page without it
  const isInBrowser = useSyncExternalStore(never, () => true, () => false);
  const user = isInBrowser ? known : null;
  const rows = [
    ['Họ tên', user?.name],
    ['Email', user?.email],
    ['Vai trò', 'Quản trị viên'],
  ];
  return (
    <div className="p-8 max-w-3xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="liquid-glass-container p-8 rounded-3xl bg-white/50 backdrop-blur-md border border-white/20 shadow-xl"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          Thông tin cá nhân
        </h1>
        <div className="mt-8 space-y-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex border-b border-gray-100 pb-4">
              <span className="w-32 shrink-0 text-gray-500 font-medium">{label}:</span>
              <span className="text-gray-800 break-all">{value || '—'}</span>
            </div>
          ))}
        </div>
      </motion.div>
      <ChangePasswordForm language="vi" change={authApi.changePassword} />
    </div>
  );
}
