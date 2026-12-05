'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import AdminSidebar from './layout/AdminSidebar.jsx';
import AdminHeader from './layout/AdminHeader.jsx';
import CommandPalette from './CommandPalette.jsx';
import { useAdminAuthStore } from '../store/adminAuthStore.js';
import { canAccessPath, getDefaultHomeRoute, getRoleLabel } from '../utils/permissions.js';

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const originalError = console.error;
  console.error = (...args) => {
    if (typeof args[0] === 'string' && args[0].includes('Encountered a script tag')) {
      return;
    }
    originalError.apply(console, args);
  };
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, checkAuth } = useAdminAuthStore();
  const isLogin = pathname === '/login';

  useEffect(() => {
    if (!isLogin) {
      checkAuth();
    }
  }, [isLogin, checkAuth]);

  useEffect(() => {
    if (!isLogin && !isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLogin, isLoading, isAuthenticated, router]);

  if (isLogin) return <>{children}</>;

  // Wix-styled branded loader using theme tokens
  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[var(--bg-page)] select-none transition-colors">
        <div className="bg-[var(--bg-card)] p-8 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col items-center text-center max-w-sm w-full mx-4 animate-in fade-in duration-200">
          <img src="/logo-maaza.png" alt="Maaza Printwala" className="h-10 w-auto mb-3 object-contain" />
          <h2 className="text-base font-bold text-[var(--text-main)]">Admin Control Panel</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1 mb-6">Checking administrator authorization...</p>
          <div className="w-6 h-6 border-2 border-[var(--border)] border-t-[var(--text-main)] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const hasScreenAccess = canAccessPath(user?.role, pathname);
  const homeRoute = getDefaultHomeRoute(user?.role);

  return (
    <>
      <AdminSidebar />
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden bg-[var(--bg-page)] transition-colors">
        <AdminHeader />
        {/* Thin styled scrollbar enabled for main content area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto bg-[var(--bg-page)] transition-colors">
          {hasScreenAccess ? (
            children
          ) : (
            <div className="max-w-md mx-auto my-12 p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] text-center shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">Access Restricted</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Your role (<span className="font-semibold text-[var(--text-main)]">{getRoleLabel(user?.role)}</span>) does not have permission to open this screen.
                </p>
              </div>
              <Link
                href={homeRoute}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[var(--text-main)] text-[var(--bg-card)] text-xs font-bold hover:opacity-90 transition-opacity"
              >
                Go to allowed screen
              </Link>
            </div>
          )}
        </main>
      </div>
      <CommandPalette />
    </>
  );
}
