'use client';

import { useAuthStore } from '@/store/auth-store';

export default function CatalogPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">Đây là trang Equipment Catalog</h1>
      <p className="text-sm text-muted-foreground">
        Dành cho Admin, Head Designer và Designer. Role hiện tại:{' '}
        <strong>{user?.role}</strong>
      </p>
    </div>
  );
}
