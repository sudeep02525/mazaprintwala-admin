'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  FileCheck,
  Eye,
} from 'lucide-react';
import axiosInstance from '@/services/axiosInstance';
import { getErrorMessage } from '@/lib/devkit';
import { toast } from 'react-hot-toast';

const formatInr = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | ACTIVE | INACTIVE

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/users?limit=200');
      const list = res.data?.data?.users || res.data?.users || res.users || [];
      setUsers(list.filter((u) => !u.role || u.role === 'USER'));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load customers'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axiosInstance
      .get('/admin/users?limit=200')
      .then((res) => {
        if (!active) return;
        const list = res.data?.data?.users || res.data?.users || res.users || [];
        setUsers(list.filter((u) => !u.role || u.role === 'USER'));
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error, 'Failed to load customers'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    users.forEach((u) => {
      if (u.isActive === false) inactive += 1;
      else active += 1;
    });
    return { total: users.length, active, inactive };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const isActive = u.isActive !== false;
      if (statusFilter === 'ACTIVE' && !isActive) return false;
      if (statusFilter === 'INACTIVE' && isActive) return false;
      if (!q) return true;
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q) ||
        u.companyName?.toLowerCase().includes(q) ||
        u.gstin?.toLowerCase().includes(q)
      );
    });
  }, [users, searchTerm, statusFilter]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] p-6 rounded-2xl border border-[var(--border)] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[var(--text-main)] tracking-tight">Customer Directory</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Registered storefront shoppers ({counts.total} total · {counts.active} active · {counts.inactive} inactive). Staff accounts live in Team &amp; Roles.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          className="p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
          title="Refresh customers"
          aria-label="Refresh customers"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="bg-[var(--bg-card)] p-4 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <Search className="w-5 h-5 text-[var(--text-faint)] shrink-0" />
          <input
            type="text"
            placeholder="Search customers by name, email, phone, company, or GSTIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm outline-none bg-transparent text-[var(--text-main)] placeholder-[var(--text-faint)]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-xs font-bold text-[var(--text-faint)] hover:text-[var(--text-muted)] px-2 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border)] self-start sm:self-auto">
          {[
            { id: 'ALL', label: `All (${counts.total})` },
            { id: 'ACTIVE', label: `Active (${counts.active})` },
            { id: 'INACTIVE', label: `Inactive (${counts.inactive})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--text-muted)]">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4 border-b border-[var(--border)]">Customer Name</th>
                <th className="px-6 py-4 border-b border-[var(--border)]">Contact Information</th>
                <th className="px-6 py-4 border-b border-[var(--border)]">Company &amp; GSTIN</th>
                <th className="px-6 py-4 border-b border-[var(--border)]">Orders &amp; Spend</th>
                <th className="px-6 py-4 border-b border-[var(--border)]">Status</th>
                <th className="px-6 py-4 border-b border-[var(--border)]">Joined Date</th>
                <th className="px-6 py-4 border-b border-[var(--border)] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-[var(--text-faint)]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0082CA]" />
                    Loading customers...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-[var(--text-faint)]">
                    <Users className="w-8 h-8 mx-auto mb-2 text-[var(--text-faint)]" />
                    No customers found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isActive = user.isActive !== false;
                  return (
                    <tr key={user._id} className="hover:bg-[var(--bg-subtle)]/80 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          href={`/customers/${user._id}`}
                          className="font-bold text-[var(--text-main)] hover:text-[#0082CA] transition-colors"
                        >
                          {user.name}
                        </Link>
                        <div className="text-[11px] font-mono text-[var(--text-faint)]">ID: {user._id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-[var(--text-main)]">
                          <Mail className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" />
                          <span>{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-0.5">
                            <Phone className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {user.companyName ? (
                          <div>
                            <div className="font-semibold text-[var(--text-main)] flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-[#0082CA] shrink-0" />
                              {user.companyName}
                            </div>
                            {user.gstin && (
                              <div className="text-xs font-mono text-[var(--text-muted)] mt-0.5 flex items-center gap-1">
                                <FileCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                                GST: {user.gstin}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--text-faint)] italic">Individual Account</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-[var(--text-main)]">
                          {user.orderCount || 0} {user.orderCount === 1 ? 'order' : 'orders'}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {formatInr(user.totalSpent || 0)} spent
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '-'}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/customers/${user._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--bg-subtle)] hover:bg-[#0082CA] text-[var(--text-main)] hover:text-white border border-[var(--border)] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View details
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
