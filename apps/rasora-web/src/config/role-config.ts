export type Role = 'ADMIN' | 'HEAD_DESIGNER' | 'DESIGNER' | 'CUSTOMER';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface NavItem {
  label: string;
  href: string;
  roles: Role[]; // Danh sách role được phép thấy mục này trên Sidebar
}

/**
 * Cấu hình màu Badge trên Topbar cho từng Role
 * (Red: Admin, Purple: Head Designer, Blue: Designer, Green: Customer)
 */
export const ROLE_BADGE_CONFIG: Record<
  Role,
  { label: string; className: string }
> = {
  ADMIN: {
    label: 'Admin',
    className: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100',
  },
  HEAD_DESIGNER: {
    label: 'Head Designer',
    className:
      'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100',
  },
  DESIGNER: {
    label: 'Designer',
    className: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100',
  },
  CUSTOMER: {
    label: 'Customer',
    className:
      'bg-green-100 text-green-700 border-green-200 hover:bg-green-100',
  },
};

/**
 * Danh sách menu Sidebar (tự động lọc theo role của user đang đăng nhập)
 * Muốn mở rộng thêm trang mới -> chỉ cần thêm 1 object vào mảng này
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Projects',
    href: '/projects',
    roles: ['ADMIN', 'HEAD_DESIGNER', 'DESIGNER', 'CUSTOMER'],
  },
  {
    label: 'Equipment Catalog',
    href: '/catalog',
    roles: ['ADMIN', 'HEAD_DESIGNER', 'DESIGNER'],
  },
  {
    label: 'User Management',
    href: '/admin/users',
    roles: ['ADMIN'],
  },
];

/**
 * Helper lấy danh sách menu hợp lệ cho 1 role
 */
export function getNavItemsByRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
