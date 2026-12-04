'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Package,
  AlertCircle,
  ExternalLink,
  DollarSign,
  Clock,
  CheckCircle2,
  Printer,
  Truck,
  FileCheck,
  ArrowRight,
  ArrowUpRight,
  Users,
  Sparkles,
  ChevronRight,
  RefreshCw,
  Plus,
  Download,
} from 'lucide-react';
import axiosInstance from '../services/axiosInstance.js';
import { useAdminAuthStore } from '../store/adminAuthStore.js';
import RevenueChart from '../components/RevenueChart.jsx';

// Format currency in Indian Rupees
const formatCurrency = (amount = 0) => {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
};

// Relative time formatting
const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Recently';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / (1000 * 60));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
};

// Generate complete 30-day continuous timeline from dailySales
const build30DaysTimeline = (dailySales = []) => {
  const map = {};
  if (Array.isArray(dailySales)) {
    dailySales.forEach((item) => {
      if (item && item._id) {
        map[item._id] = {
          orders: item.orders || 0,
          revenue: item.revenue || 0,
        };
      }
    });
  }

  const timeline = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    const entry = map[dateStr] || { orders: 0, revenue: 0 };
    timeline.push({
      date: dateStr,
      label,
      orders: entry.orders,
      revenue: entry.revenue,
    });
  }
  return timeline;
};

export default function AdminDashboardPage() {
  const { user } = useAdminAuthStore();
  const [timeFilter, setTimeFilter] = useState('Month'); // 'Day' | 'Week' | 'Month' | 'Year'

  // Real API query for admin dashboard statistics
  const {
    data: statsResponse,
    isLoading: isStatsLoading,
    isError: isStatsError,
    error: statsError,
    refetch,
  } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => axiosInstance.get('/admin/stats'),
    staleTime: 30000,
    retry: 1,
  });

  // Automatically refresh stats on live order arrival
  useEffect(() => {
    const handleNewOrder = () => {
      refetch();
    };
    window.addEventListener('admin-new-order', handleNewOrder);
    return () => {
      window.removeEventListener('admin-new-order', handleNewOrder);
    };
  }, [refetch]);

  // Extract authoritative data without any fake mock fallback
  const rawStats = statsResponse?.data?.stats || statsResponse?.stats;
  const recentOrders = statsResponse?.data?.recentOrders || statsResponse?.recentOrders || [];
  const rawDailySales = statsResponse?.data?.dailySales || statsResponse?.dailySales || [];

  // Build 30-day time-series array (shared by RevenueChart & 30d CSV export)
  const timelineData = useMemo(() => build30DaysTimeline(rawDailySales), [rawDailySales]);

  // Export CSV Handler
  const handleExportCSV = () => {
    const headers = ['Date', 'Orders', 'Revenue (INR)'];
    const rows = timelineData.map((d) => [d.date, d.orders, d.revenue]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `maaza_sales_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Loading skeleton with theme tokens
  if (isStatsLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)]">
          <div className="space-y-2">
            <div className="h-6 w-48 bg-[var(--bg-subtle)] rounded"></div>
            <div className="h-4 w-72 bg-[var(--bg-subtle)] rounded"></div>
          </div>
          <div className="h-9 w-32 bg-[var(--bg-subtle)] rounded-full"></div>
        </div>

        {/* 4 Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] space-y-3">
              <div className="h-4 w-20 bg-[var(--bg-subtle)] rounded"></div>
              <div className="h-8 w-28 bg-[var(--bg-subtle)] rounded"></div>
              <div className="h-4 w-32 bg-[var(--bg-subtle)] rounded"></div>
            </div>
          ))}
        </div>

        {/* 2 Columns Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)] h-72"></div>
            <div className="bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)] h-80"></div>
          </div>
          <div className="space-y-6">
            <div className="bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)] h-32"></div>
            <div className="bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)] h-48"></div>
            <div className="bg-[var(--bg-card)] p-6 rounded-[12px] border border-[var(--border)] h-64"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isStatsError) {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-[var(--bg-card)] p-8 rounded-[12px] border border-[var(--border)] text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-red-500/10 text-[var(--accent-red)] flex items-center justify-center mx-auto mb-4 border border-red-500/20">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-[var(--text-main)]">Failed to load dashboard data</h2>
        <p className="text-xs text-[var(--text-muted)] mt-1 mb-6">
          {statsError?.message || 'Could not connect to the administration server. Please verify backend connectivity.'}
        </p>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-[var(--text-main)] text-[var(--bg-card)] hover:opacity-90 transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    );
  }

  // Authoritative real fields
  const stats = {
    totalOrders: rawStats?.totalOrders ?? 0,
    totalProducts: rawStats?.totalProducts ?? 0,
    totalUsers: rawStats?.totalUsers ?? 0,
    totalCategories: rawStats?.totalCategories ?? 0,
    totalRevenue: rawStats?.totalRevenue ?? 0,
    pendingArtworkReviews: rawStats?.pendingArtworkReviews ?? 0,
    todayOrders: rawStats?.todayOrders ?? 0,
    revenueToday: rawStats?.revenueToday ?? 0,
    revenueThisMonth: rawStats?.revenueThisMonth ?? 0,
    growth: rawStats?.growth || {
      orders: 0,
      revenue: 0,
      customers: 0,
      ordersThisWeek: 0,
      ordersLastWeek: 0,
      revenueThisWeek: 0,
      revenueLastWeek: 0,
      usersThisWeek: 0,
      usersLastWeek: 0,
    },
    productStatus: rawStats?.productStatus || {
      active: rawStats?.totalProducts ?? 0,
      outOfStock: 0,
      draft: 0,
    },
    statusBreakdown: rawStats?.statusBreakdown || {
      NEW: 0,
      ARTWORK_REVIEW: 0,
      PRODUCTION: 0,
      DISPATCH_READY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    },
  };

  const adminName = user?.name ? user.name.split(' ')[0] : 'Admin';

  return (
    <div className="space-y-6 max-w-7xl mx-auto select-none transition-colors">
      {/* =========================================================================
          Top Header: Greeting, Overview Performance Title, and Time Filter Tabs
      ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--bg-card)] p-5 sm:p-6 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-[var(--text-main)]">Hello, {adminName}</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-[var(--accent-green)] border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] animate-pulse"></span>
              Live Storefront Connected
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1 font-normal">
            Overview performance across production queues, customer proofing, and revenue.
          </p>
        </div>

        {/* Wix-style Filter Pills: Day | Week | Month | Year */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="inline-flex p-1 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border)]">
            {['Day', 'Week', 'Month', 'Year'].map((filter) => (
              <button
                key={filter}
                onClick={() => setTimeFilter(filter)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  timeFilter === filter
                    ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <a
            href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--text-main)] text-[var(--bg-card)] hover:opacity-90 transition-all shadow-xs"
          >
            <span>Open Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* =========================================================================
          4 Overview Cards (Wix-Style, Clickable): Orders | Revenue | Customers | Artwork
      ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Orders (Clickable to /orders) */}
        <Link
          href="/orders"
          className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--border-strong)] hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">Orders</span>
            <span className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border)] group-hover:bg-[var(--hover)]">
              <ShoppingCart className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-main)]" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[var(--text-main)] tracking-tight">
              {timeFilter === 'Day'
                ? stats.todayOrders
                : timeFilter === 'Week'
                ? stats.growth.ordersThisWeek || stats.totalOrders
                : stats.totalOrders}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded ${
                  stats.growth.orders > 0
                    ? 'bg-emerald-500/10 text-[var(--accent-green)]'
                    : stats.growth.orders < 0
                    ? 'bg-red-500/10 text-[var(--accent-red)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {stats.growth.orders > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : stats.growth.orders < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : null}
                {stats.growth.orders > 0 ? `+${stats.growth.orders}%` : `${stats.growth.orders}%`}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">from last 7 days</span>
            </div>
            <p className="text-[11px] text-[var(--text-faint)] mt-1.5 font-medium flex items-center justify-between">
              <span>{stats.todayOrders} new order{stats.todayOrders !== 1 ? 's' : ''} today</span>
              <span className="text-[10px] text-[var(--text-main)] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                View →
              </span>
            </p>
          </div>
        </Link>

        {/* Card 2: Revenue (Clickable to /reports) */}
        <Link
          href="/reports"
          className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--border-strong)] hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">Revenue</span>
            <span className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border)] group-hover:bg-[var(--hover)]">
              <DollarSign className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-main)]" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[var(--text-main)] tracking-tight">
              {timeFilter === 'Day'
                ? formatCurrency(stats.revenueToday)
                : timeFilter === 'Week'
                ? formatCurrency(stats.growth.revenueThisWeek || stats.totalRevenue)
                : formatCurrency(stats.totalRevenue)}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded ${
                  stats.growth.revenue > 0
                    ? 'bg-emerald-500/10 text-[var(--accent-green)]'
                    : stats.growth.revenue < 0
                    ? 'bg-red-500/10 text-[var(--accent-red)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {stats.growth.revenue > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : stats.growth.revenue < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : null}
                {stats.growth.revenue > 0 ? `+${stats.growth.revenue}%` : `${stats.growth.revenue}%`}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">from last 7 days</span>
            </div>
            <p className="text-[11px] text-[var(--text-faint)] mt-1.5 font-medium flex items-center justify-between">
              <span>{formatCurrency(stats.revenueToday)} gained today</span>
              <span className="text-[10px] text-[var(--text-main)] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                Reports →
              </span>
            </p>
          </div>
        </Link>

        {/* Card 3: Customers (Clickable to /customers) */}
        <Link
          href="/customers"
          className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--border-strong)] hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">Customers</span>
            <span className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border)] group-hover:bg-[var(--hover)]">
              <Users className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-main)]" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[var(--text-main)] tracking-tight">
              {stats.totalUsers}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded ${
                  stats.growth.customers > 0
                    ? 'bg-emerald-500/10 text-[var(--accent-green)]'
                    : stats.growth.customers < 0
                    ? 'bg-red-500/10 text-[var(--accent-red)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {stats.growth.customers > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : stats.growth.customers < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : null}
                {stats.growth.customers > 0 ? `+${stats.growth.customers}%` : `${stats.growth.customers}%`}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">from last 7 days</span>
            </div>
            <p className="text-[11px] text-[var(--text-faint)] mt-1.5 font-medium flex items-center justify-between">
              <span>{stats.growth.usersThisWeek > 0 ? `+${stats.growth.usersThisWeek} new this week` : 'Authoritative registered base'}</span>
              <span className="text-[10px] text-[var(--text-main)] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                List →
              </span>
            </p>
          </div>
        </Link>

        {/* Card 4: Pending Artwork (Clickable to /orders) */}
        <Link
          href="/orders"
          className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--border-strong)] hover:shadow-md transition-all group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-colors">Pending Artwork</span>
            <span className="p-2 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border)] group-hover:bg-[var(--hover)]">
              <FileCheck className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-main)]" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-[var(--text-main)] tracking-tight flex items-center gap-2">
              <span>{stats.pendingArtworkReviews}</span>
              {stats.pendingArtworkReviews > 0 ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                  ⚠ {stats.pendingArtworkReviews} new
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-[var(--accent-green)] border border-emerald-500/20">
                  All clear
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)]">Pre-press check required</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[var(--text-main)] group-hover:underline inline-flex items-center gap-1">
                <span>Review files now</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* =========================================================================
          Two Columns: Wide Left (Revenue + Chart + Orders) and Narrow Right (Advisor, Products, Activities)
      ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ==================== WIDE LEFT COLUMN (2 Cols) ==================== */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Revenue Card + Daily Revenue Bars */}
          <div className="bg-[var(--bg-card)] p-5 sm:p-6 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[var(--text-main)]">Revenue</h2>
                  <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-[var(--bg-subtle)] hover:bg-[var(--hover)] text-[var(--text-main)] border border-[var(--border)] transition-colors ml-1 cursor-pointer"
                    title="Export 30-Day Sales Data as CSV"
                  >
                    <Download className="w-3 h-3 text-[var(--text-muted)]" />
                    <span>Export CSV</span>
                  </button>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Authoritative volume across storefront orders</p>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-2xl font-black text-[var(--text-main)]">
                  {formatCurrency(stats.totalRevenue)}
                </div>
                {Number(stats.revenueThisMonth) > 0 ? (
                  <div className="text-xs text-[var(--accent-green)] font-semibold mt-0.5">
                    You gained {formatCurrency(stats.revenueThisMonth)} this month
                  </div>
                ) : (
                  <div className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                    No revenue yet this month
                  </div>
                )}
              </div>
            </div>

            <RevenueChart timeline={timelineData} />
          </div>

          {/* Operational Workflow Status Pipeline */}
          <div className="bg-[var(--bg-card)] p-5 sm:p-6 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">Order Fulfillment Pipeline</h3>
                <p className="text-xs text-[var(--text-muted)]">Live status breakdown from database records</p>
              </div>
              <Link
                href="/orders"
                className="text-xs font-semibold text-[var(--text-main)] hover:underline inline-flex items-center gap-1"
              >
                <span>Manage Orders</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {/* Step 1: New Orders */}
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">New</span>
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                </div>
                <p className="text-lg font-black text-[var(--text-main)] mt-1">{stats.statusBreakdown.NEW}</p>
                <p className="text-[10px] text-[var(--text-faint)]">Order received</p>
              </div>

              {/* Step 2: Artwork Review */}
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">Artwork QC</span>
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                </div>
                <p className="text-lg font-black text-[var(--text-main)] mt-1">{stats.statusBreakdown.ARTWORK_REVIEW}</p>
                <p className="text-[10px] text-[var(--text-faint)]">Pre-press proofing</p>
              </div>

              {/* Step 3: In Production */}
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">Production</span>
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                </div>
                <p className="text-lg font-black text-[var(--text-main)] mt-1">{stats.statusBreakdown.PRODUCTION}</p>
                <p className="text-[10px] text-[var(--text-faint)]">On printing press</p>
              </div>

              {/* Step 4: Dispatch Ready */}
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">Dispatch</span>
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                </div>
                <p className="text-lg font-black text-[var(--text-main)] mt-1">{stats.statusBreakdown.DISPATCH_READY}</p>
                <p className="text-[10px] text-[var(--text-faint)]">Packed & ready</p>
              </div>

              {/* Step 5: Delivered */}
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">Delivered</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
                <p className="text-lg font-black text-[var(--text-main)] mt-1">{stats.statusBreakdown.DELIVERED}</p>
                <p className="text-[10px] text-[var(--text-faint)]">Completed</p>
              </div>
            </div>
          </div>

          {/* Recent Orders Table (Authoritative Real Records with thin scrollbar) */}
          <div className="bg-[var(--bg-card)] rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-5 flex items-center justify-between border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">Recent Production Orders</h3>
                <p className="text-xs text-[var(--text-muted)]">Latest orders received from storefront customers</p>
              </div>
              <Link
                href="/orders"
                className="text-xs font-semibold text-[var(--text-main)] hover:underline inline-flex items-center gap-1"
              >
                <span>View Complete Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] text-[var(--text-faint)] flex items-center justify-center mx-auto mb-3">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[var(--text-main)]">No customer orders placed yet</p>
                <p className="text-xs text-[var(--text-muted)] mt-1 mb-4">
                  Once customers place orders on your storefront, they will immediately appear here.
                </p>
                <a
                  href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--text-main)] text-[var(--bg-card)] hover:opacity-90 transition-colors"
                >
                  <span>Visit Storefront</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[11px] uppercase font-bold text-[var(--text-muted)] tracking-wider sticky top-0">
                      <th className="py-3 px-5">Order #</th>
                      <th className="py-3 px-5">Client / Account</th>
                      <th className="py-3 px-5">Specification</th>
                      <th className="py-3 px-5">Amount</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)] text-xs">
                    {recentOrders.map((order) => {
                      const clientName =
                        order.user?.name ||
                        order.contactDetails?.fullName ||
                        order.deliveryAddress?.fullName ||
                        'Guest Client';
                      const clientEmail =
                        order.user?.email ||
                        order.contactDetails?.email ||
                        'Direct order';
                      const firstItem = order.items?.[0];
                      const totalAmt = order.finalPayableAmount || order.totalAmount || 0;
                      const status = order.fulfilmentStatus || order.orderStatus || 'ORDER_RECEIVED';

                      const isReview = status === 'ARTWORK_REVIEW' || status === 'ARTWORK_CHANGES_REQUIRED';
                      const isProd = status === 'PRINTING' || status === 'PRODUCTION' || status === 'QUEUED_FOR_PRINTING';
                      const isDelivered = status === 'DELIVERED';

                      return (
                        <tr key={order._id} className="hover:bg-[var(--hover)] transition-colors">
                          <td className="py-3.5 px-5 font-bold text-[var(--text-main)]">
                            {order.orderNumber}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[var(--text-main)]">{clientName}</p>
                            <p className="text-[11px] text-[var(--text-faint)] truncate max-w-[140px]">
                              {clientEmail}
                            </p>
                          </td>
                          <td className="py-3.5 px-5 text-[var(--text-muted)]">
                            <p className="font-medium text-[var(--text-main)] truncate max-w-[180px]">
                              {firstItem?.productNameSnapshot || 'Custom Print Job'}
                            </p>
                            <span className="text-[11px] text-[var(--text-faint)]">
                              Qty: {firstItem?.quantity || 1} units
                            </span>
                          </td>
                          <td className="py-3.5 px-5 font-bold text-[var(--text-main)]">
                            {formatCurrency(totalAmt)}
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                isReview
                                  ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                                  : isProd
                                  ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                                  : isDelivered
                                  ? 'bg-emerald-500/15 text-[var(--accent-green)] border border-emerald-500/30'
                                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border)]'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isReview
                                    ? 'bg-amber-500 animate-pulse'
                                    : isProd
                                    ? 'bg-purple-400'
                                    : isDelivered
                                    ? 'bg-[var(--accent-green)]'
                                    : 'bg-[var(--text-muted)]'
                                }`}
                              ></span>
                              {status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <Link
                              href={`/orders/${order._id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[var(--text-main)] bg-[var(--bg-subtle)] hover:bg-[var(--hover)] border border-[var(--border)] rounded-md transition-colors"
                            >
                              <span>Manage</span>
                              <ChevronRight className="w-3 h-3" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ==================== NARROW RIGHT COLUMN (1 Col) ==================== */}
        <div className="space-y-6">
          
          {/* 1. Shop Advisor (Real Data Driven Alert) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider px-1">
              Shop Advisor
            </h3>

            {stats.pendingArtworkReviews > 0 ? (
              <div className="bg-amber-500/10 p-5 rounded-[12px] border border-amber-500/30 shadow-[var(--shadow-card)] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500 shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-amber-500">
                      {stats.pendingArtworkReviews} order{stats.pendingArtworkReviews > 1 ? 's' : ''} need artwork review
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      Customer upload files are awaiting DPI resolution &amp; bleed proofing before pressing.
                    </p>
                  </div>
                </div>
                <Link
                  href="/orders"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors shadow-xs"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Review Proofs Now</span>
                </Link>
              </div>
            ) : stats.statusBreakdown.PRODUCTION > 0 ? (
              <div className="bg-purple-500/10 p-5 rounded-[12px] border border-purple-500/30 shadow-[var(--shadow-card)] space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400 shrink-0">
                    <Printer className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-purple-400">
                      {stats.statusBreakdown.PRODUCTION} job{stats.statusBreakdown.PRODUCTION > 1 ? 's' : ''} on printing press
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      Jobs are printing on schedule. Prepare packaging for dispatch.
                    </p>
                  </div>
                </div>
                <Link
                  href="/orders"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-xs"
                >
                  <span>Track Press Run</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="bg-emerald-500/10 p-5 rounded-[12px] border border-emerald-500/30 shadow-[var(--shadow-card)]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/20 text-[var(--accent-green)] shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[var(--accent-green)]">
                      All queues running smoothly
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      No artwork bottlenecks. Storefront catalogue is active and accepting new orders.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Products Breakdown Widget (Active / Out of Stock / Draft) */}
          <div className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">Products</h3>
                <p className="text-[11px] text-[var(--text-muted)]">Catalogue availability status</p>
              </div>
              <Link
                href="/products"
                className="text-xs font-semibold text-[var(--text-main)] hover:underline inline-flex items-center gap-1"
              >
                <span>See All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Active */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--hover)] transition-colors">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-green)]"></span>
                  <span className="font-medium text-[var(--text-muted)]">Active</span>
                </div>
                <span className="font-bold text-[var(--text-main)]">
                  {stats.productStatus.active}
                </span>
              </div>

              {/* Out of Stock */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--hover)] transition-colors">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-red)]"></span>
                  <span className="font-medium text-[var(--text-muted)]">Out of stock</span>
                </div>
                <span className="font-bold text-[var(--text-main)]">
                  {stats.productStatus.outOfStock}
                </span>
              </div>

              {/* Draft */}
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--hover)] transition-colors">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--text-faint)]"></span>
                  <span className="font-medium text-[var(--text-muted)]">Draft</span>
                </div>
                <span className="font-bold text-[var(--text-main)]">
                  {stats.productStatus.draft}
                </span>
              </div>
            </div>

            <Link
              href="/products/add"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)] hover:bg-[var(--hover)] border border-[var(--border)] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Product</span>
            </Link>
          </div>

          {/* 3. Recent Activities Widget */}
          <div className="bg-[var(--bg-card)] p-5 rounded-[12px] border border-[var(--border)] shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-main)]">Recent Activities</h3>
                <p className="text-[11px] text-[var(--text-muted)]">Live storefront order events</p>
              </div>
              <Link
                href="/orders"
                className="text-xs font-semibold text-[var(--text-main)] hover:underline inline-flex items-center gap-1"
              >
                <span>All Orders</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-[var(--text-faint)] text-center py-4">No recent activity recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.slice(0, 5).map((order) => {
                  const clientName =
                    order.user?.name ||
                    order.contactDetails?.fullName ||
                    order.deliveryAddress?.fullName ||
                    'Customer';
                  const productName = order.items?.[0]?.productNameSnapshot || 'Print Items';
                  const timeAgo = formatTimeAgo(order.createdAt);

                  return (
                    <div key={order._id} className="flex items-start gap-2.5 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-main)] mt-1.5 shrink-0"></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[var(--text-main)] leading-snug">
                          <span className="font-semibold">{clientName}</span> ordered{' '}
                          <span className="text-[var(--text-muted)]">{productName}</span>
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--text-faint)]">
                          <span>{timeAgo}</span>
                          <span>•</span>
                          <span className="font-semibold text-[var(--text-main)]">
                            {formatCurrency(order.finalPayableAmount || order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
