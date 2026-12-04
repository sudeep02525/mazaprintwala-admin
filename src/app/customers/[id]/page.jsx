'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UserCheck,
  UserX,
  Trash2,
  Mail,
  Phone,
  Building2,
  FileCheck,
  ShoppingBag,
  IndianRupee,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance';
import { useAdminAuthStore } from '@/store/adminAuthStore';
import { canDeleteCustomer } from '@/utils/permissions';
import { getErrorMessage } from '@/lib/devkit';

const formatInr = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const formatOrderStatus = (status) =>
  String(status || 'PENDING').replace(/_/g, ' ');

export default function AdminCustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const currentUser = useAdminAuthStore((s) => s.user);
  const allowDelete = canDeleteCustomer(currentUser?.role);

  const [customer, setCustomer] = useState(null);
  const [stats, setStats] = useState({ orderCount: 0, totalSpent: 0, isActive: true });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    if (!customerId) return;
    let active = true;
    axiosInstance
      .get(`/admin/users/${customerId}`)
      .then((res) => {
        if (!active) return;
        const payload = res?.data || res;
        setCustomer(payload?.customer || null);
        setStats(payload?.stats || { orderCount: 0, totalSpent: 0, isActive: true });
        setRecentOrders(payload?.recentOrders || []);
        setLoadError('');
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err, 'Failed to load customer details'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [customerId]);

  const handleToggleActive = async () => {
    if (!customer?._id || statusUpdating) return;
    const nextActive = !(customer.isActive !== false);
    setStatusUpdating(true);
    setActionNotice('');
    try {
      const res = await axiosInstance.patch(`/admin/users/${customer._id}/status`, {
        isActive: nextActive,
      });
      const updated = res?.data?.customer || res?.customer;
      setCustomer((prev) => ({ ...(prev || {}), ...(updated || {}), isActive: nextActive }));
      setStats((prev) => ({ ...prev, isActive: nextActive }));
      toast.success(nextActive ? 'Customer account activated' : 'Customer account deactivated');
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not update customer status');
      toast.error(msg);
      setActionNotice(msg);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customer?._id || !allowDelete || deleting) return;
    setDeleting(true);
    setActionNotice('');
    try {
      await axiosInstance.delete(`/admin/users/${customer._id}`);
      toast.success(`${customer.name || customer.email} deleted permanently`);
      router.push('/customers');
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not delete customer');
      setActionNotice(msg);
      toast.error(msg);
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto">
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-12 text-center text-[var(--text-muted)]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-[#0082CA]" />
          Loading customer profile...
        </div>
      </div>
    );
  }

  if (loadError || !customer) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        <Link
          href="/customers"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Customers
        </Link>
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="text-lg font-bold text-[var(--text-main)]">Unable to open customer</h2>
          <p className="text-sm text-[var(--text-muted)]">{loadError || 'Customer not found.'}</p>
        </div>
      </div>
    );
  }

  const isActive = customer.isActive !== false;

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/customers"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Customers
        </Link>
      </div>

      {/* Customer Header & Actions */}
      <div className="bg-[var(--bg-card)] p-6 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-[var(--text-main)] tracking-tight">
              {customer.name || 'Unnamed Customer'}
            </h1>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Joined{' '}
            {customer.createdAt
              ? new Date(customer.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : '—'}
          </p>
        </div>

        {/* Actions: Deactivate/Activate + Super Admin only Delete */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={statusUpdating}
            onClick={handleToggleActive}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
              isActive
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
            }`}
          >
            {isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            {statusUpdating ? 'Updating...' : isActive ? 'Deactivate' : 'Activate'}
          </button>

          {allowDelete && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete customer
            </button>
          )}
        </div>
      </div>

      {/* Refusal / Action Notice Banner */}
      {actionNotice && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-[var(--text-main)] rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-sm flex-1">{actionNotice}</div>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Three Numbers Across the Top */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg-card)] p-5 rounded-2xl border border-[var(--border)] shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Orders Placed</span>
            <ShoppingBag className="w-4 h-4 text-[#0082CA]" />
          </div>
          <div className="text-3xl font-black text-[var(--text-main)] mt-2">
            {stats.orderCount ?? 0}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">Total orders linked to this account</p>
        </div>

        <div className="bg-[var(--bg-card)] p-5 rounded-2xl border border-[var(--border)] shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Total Spent</span>
            <IndianRupee className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-[var(--text-main)] mt-2">
            {formatInr(stats.totalSpent || 0)}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">Completed paid order total</p>
        </div>

        <div className="bg-[var(--bg-card)] p-5 rounded-2xl border border-[var(--border)] shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span>Account Status</span>
            <ShieldCheck className={`w-4 h-4 ${isActive ? 'text-emerald-500' : 'text-rose-500'}`} />
          </div>
          <div
            className={`text-3xl font-black mt-2 ${
              isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {isActive ? 'Can sign in and place orders' : 'Login blocked; history preserved'}
          </p>
        </div>
      </div>

      {/* Customer Profile Details Card */}
      <div className="bg-[var(--bg-card)] p-6 rounded-2xl border border-[var(--border)] shadow-sm">
        <h2 className="text-base font-bold text-[var(--text-main)] mb-4">Customer Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Full Name</div>
            <div className="font-semibold text-[var(--text-main)] mt-1">{customer.name || '—'}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Email
            </div>
            <div className="font-semibold text-[var(--text-main)] mt-1 break-all">{customer.email || '—'}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Phone
            </div>
            <div className="font-semibold text-[var(--text-main)] mt-1">{customer.phone || '—'}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Company
            </div>
            <div className="font-semibold text-[var(--text-main)] mt-1">{customer.companyName || 'Individual Account'}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border)]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5" /> GST Number
            </div>
            <div className="font-mono font-semibold text-[var(--text-main)] mt-1">{customer.gstin || '—'}</div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-main)]">Recent Orders</h2>
            <p className="text-xs text-[var(--text-muted)]">Orders placed by this customer</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--text-muted)]">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-3.5 border-b border-[var(--border)]">Order #</th>
                <th className="px-6 py-3.5 border-b border-[var(--border)]">Date</th>
                <th className="px-6 py-3.5 border-b border-[var(--border)]">Amount</th>
                <th className="px-6 py-3.5 border-b border-[var(--border)]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-10 text-xs text-[var(--text-faint)]">
                    This customer has not placed any orders yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-[var(--bg-subtle)]/70 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-[var(--text-main)]">
                      {order.orderNumber}
                      {order.itemCount > 0 && (
                        <span className="ml-2 text-[11px] font-sans font-normal text-[var(--text-muted)]">
                          ({order.itemCount} {order.itemCount === 1 ? 'item' : 'items'})
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-[var(--text-main)] whitespace-nowrap">
                      {formatInr(order.finalPayableAmount)}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--text-main)]">
                          {formatOrderStatus(order.fulfilmentStatus)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                          {formatOrderStatus(order.paymentStatus)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal (Super Admin only) */}
      {allowDelete && showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-main)]">Delete customer account?</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                  {stats.orderCount > 0
                    ? `This customer has ${stats.orderCount} ${stats.orderCount === 1 ? 'order' : 'orders'}. Deleting will be refused so order and revenue records remain intact — use Deactivate instead.`
                    : `This will permanently delete ${customer.name || customer.email}. This action cannot be undone.`}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[var(--border)] text-[var(--text-main)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteCustomer}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
