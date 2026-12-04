'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Plus,
  FolderTree,
  Ticket,
  Truck,
  Users,
  BarChart3,
  Star,
  Headphones,
  Layers,
  FileText,
  Settings,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useAdminUIStore } from '../store/adminUIStore.js';
import { useAdminAuthStore } from '../store/adminAuthStore.js';
import { canAccessPath } from '../utils/permissions.js';

const commands = [
  { name: 'Dashboard', href: '/', category: 'Navigation', icon: LayoutDashboard },
  { name: 'Orders', href: '/orders', category: 'Navigation', icon: ShoppingCart },
  { name: 'Products Catalogue', href: '/products', category: 'Navigation', icon: Package },
  { name: 'Add New Product', href: '/products/add', category: 'Actions', icon: Plus },
  { name: 'Categories', href: '/categories', category: 'Navigation', icon: FolderTree },
  { name: 'Add Category', href: '/categories/add', category: 'Actions', icon: Plus },
  { name: 'Coupons & Promo', href: '/coupons', category: 'Navigation', icon: Ticket },
  { name: 'Delivery Rules', href: '/delivery-rules', category: 'Navigation', icon: Truck },
  { name: 'Reports & Sales', href: '/reports', category: 'Navigation', icon: BarChart3 },
  { name: 'Customers', href: '/customers', category: 'Navigation', icon: Users },
  { name: 'Reviews', href: '/reviews', category: 'Navigation', icon: Star },
  { name: 'Support & Leads', href: '/support', category: 'Navigation', icon: Headphones },
  { name: 'Site Content', href: '/cms', category: 'Navigation', icon: Layers },
  { name: 'Templates', href: '/templates', category: 'Navigation', icon: FileText },
  { name: 'Team & Roles', href: '/team', category: 'System', icon: ShieldCheck },
  { name: 'Store Setup', href: '/setup', category: 'System', icon: Wrench },
  { name: 'Settings', href: '/settings', category: 'Navigation', icon: Settings },
  { name: 'Open Live Storefront', href: process.env.NEXT_PUBLIC_STOREFRONT_URL || 'http://localhost:3000', isExternal: true, category: 'Storefront', icon: ExternalLink },
];

export default function CommandPalette() {
  const router = useRouter();
  const user = useAdminAuthStore((s) => s.user);
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useAdminUIStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  // Global Ctrl+K / Cmd+K keybinding listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  // Filtered commands (respects role access)
  const filteredCommands = commands.filter(
    (cmd) =>
      (cmd.isExternal || canAccessPath(user?.role, cmd.href)) &&
      (cmd.name.toLowerCase().includes(query.toLowerCase()) ||
        cmd.category.toLowerCase().includes(query.toLowerCase()))
  );

  const handleSelect = (cmd) => {
    setCommandPaletteOpen(false);
    if (cmd.isExternal) {
      window.open(cmd.href, '_blank', 'noopener,noreferrer');
    } else {
      router.push(cmd.href);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredCommands[selectedIndex]);
    }
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => setCommandPaletteOpen(false)}
      />

      {/* Palette Modal */}
      <div className="relative w-full max-w-xl bg-[var(--bg-card)] text-[var(--text-main)] rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150 transition-colors">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-[var(--border)]">
          <Search className="w-5 h-5 text-[var(--text-faint)] shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a page, command, or action... (↑↓ to navigate, Esc to close)"
            className="w-full py-4 text-sm bg-transparent text-[var(--text-main)] placeholder-[var(--text-faint)] focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-subtle)] border border-[var(--border)] rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[var(--border)]">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No matching pages or actions found.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredCommands.map((cmd, index) => {
                const Icon = cmd.icon;
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={cmd.name}
                    onClick={() => handleSelect(cmd)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-[var(--text-main)] text-[var(--bg-card)] font-medium shadow-xs'
                        : 'text-[var(--text-muted)] hover:bg-[var(--hover)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[var(--bg-card)]' : 'text-[var(--text-muted)]'}`} />
                      <span className="font-medium">{cmd.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] ${isSelected ? 'opacity-80' : 'text-[var(--text-faint)]'}`}>
                        {cmd.category}
                      </span>
                      {isSelected && <ArrowRight className="w-3.5 h-3.5 text-[var(--bg-card)]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-4 py-2 bg-[var(--bg-subtle)] border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-faint)]">
          <span>Navigate with arrows ↑↓</span>
          <span>Press Enter to select</span>
        </div>
      </div>
    </div>
  );
}
