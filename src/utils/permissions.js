export const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'PRODUCTION'];

export const ALL_ROLES = [
  { value: 'SUPER_ADMIN', label: 'Super Admin', desc: 'Everything, including Team & Roles, Settings, Coupons, Delivery Rules, Reports, and Deletes' },
  { value: 'ADMIN', label: 'Admin', desc: 'Catalogue, Orders, Content (CMS), Templates, Customers, Reviews, and Support' },
  { value: 'SUPPORT', label: 'Support', desc: 'Orders (read-only) and Support & Leads' },
  { value: 'PRODUCTION', label: 'Production', desc: 'Orders & QC (view orders and update status)' },
  { value: 'USER', label: 'Customer', desc: 'Standard storefront customer (no admin panel access)' },
];

export const ROLE_LABELS = Object.fromEntries(ALL_ROLES.map((r) => [r.value, r.label]));

const ROUTE_RULES = [
  { prefix: '/reports', roles: ['SUPER_ADMIN'] },
  { prefix: '/coupons', roles: ['SUPER_ADMIN'] },
  { prefix: '/delivery-rules', roles: ['SUPER_ADMIN'] },
  { prefix: '/team', roles: ['SUPER_ADMIN'] },
  { prefix: '/setup', roles: ['SUPER_ADMIN'] },
  { prefix: '/settings', roles: ['SUPER_ADMIN'] },
  { prefix: '/orders', roles: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'PRODUCTION'] },
  { prefix: '/support', roles: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT'] },
  { prefix: '/products', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/categories', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/customers', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/reviews', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/cms', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/templates', roles: ['SUPER_ADMIN', 'ADMIN'] },
  { prefix: '/', roles: ['SUPER_ADMIN', 'ADMIN'] },
];

export const isStaffRole = (role) => STAFF_ROLES.includes(role);

export const STAFF_ROLE_OPTIONS = ALL_ROLES.filter((r) => isStaffRole(r.value));

export const getRoleLabel = (role) => ROLE_LABELS[role] || role || 'Staff';

export const canAccessPath = (role, pathname = '/') => {
  if (!role || !isStaffRole(role)) return false;
  if (role === 'SUPER_ADMIN') return true;
  if (!pathname || pathname === '/') {
    return ROUTE_RULES.find((r) => r.prefix === '/').roles.includes(role);
  }
  const match = ROUTE_RULES.find(
    (r) => r.prefix !== '/' && (pathname === r.prefix || pathname.startsWith(`${r.prefix}/`))
  );
  if (!match) return false;
  return match.roles.includes(role);
};

export const canDeleteCatalog = (role) => role === 'SUPER_ADMIN';

export const canDeleteCustomer = (role) => role === 'SUPER_ADMIN';

export const canUpdateOrderStatus = (role) =>
  ['SUPER_ADMIN', 'ADMIN', 'PRODUCTION'].includes(role);

export const getDefaultHomeRoute = (role) =>
  role === 'SUPER_ADMIN' || role === 'ADMIN' ? '/' : '/orders';
