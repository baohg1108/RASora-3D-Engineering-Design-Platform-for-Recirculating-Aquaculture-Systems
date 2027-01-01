'use client';

import { ROLE_BADGE_CONFIG, User } from '@/config/role-config';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TopbarProps {
  user: User;
  onLogout: () => void;
}

export function Topbar({ user, onLogout }: TopbarProps) {
  const badgeConfig = ROLE_BADGE_CONFIG[user.role];

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-6">
      <div className="text-sm text-muted-foreground">Workspace</div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">
          {user.fullName || user.email}
        </span>
        <Badge
          variant="outline"
          className={cn('border font-medium', badgeConfig.className)}
        >
          {badgeConfig.label}
        </Badge>
        <Button variant="outline" size="sm" onClick={onLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
