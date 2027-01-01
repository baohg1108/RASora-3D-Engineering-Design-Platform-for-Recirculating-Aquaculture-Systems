'use client';

import { useAuthStore } from '@/store/auth-store';

export default function AdminUsersPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">
        Đây là trang Admin (User Management)
      </h1>
      <p className="text-sm text-muted-foreground">
        Khu vực quản trị hệ thống. Role hiện tại: <strong>{user?.role}</strong>
      </p>
    </div>
  );
}
