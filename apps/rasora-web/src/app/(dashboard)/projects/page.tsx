'use client';

import { useAuthStore } from '@/store/auth-store';

export default function ProjectsPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">Đây là trang Projects</h1>
      <p className="text-sm text-muted-foreground">
        Đang đăng nhập với tài khoản: <strong>{user?.email}</strong> — Role:{' '}
        <strong>{user?.role}</strong>
      </p>
    </div>
  );
}
