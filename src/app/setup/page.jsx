'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Wrench,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Languages,
  Crown,
  Truck,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/axiosInstance.js';

function StatusBadge({ ready, labelReady, labelPending }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
        ready
          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
          : 'bg-amber-500/10 text-amber-500 border-amber-500/25'
      }`}
    >
      {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
      <span>{ready ? labelReady : labelPending}</span>
    </span>
  );
}

export default function SetupPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [runningTask, setRunningTask] = useState('');
  const [promoteEmail, setPromoteEmail] = useState('');

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/admin/setup/status');
      setStatus(res?.data || res);
    } catch (err) {
      toast.error(err?.message || 'Could not load setup status');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axiosInstance
      .get('/admin/setup/status')
      .then((res) => {
        if (active) setStatus(res?.data || res);
      })
      .catch((err) => {
        if (active) toast.error(err?.message || 'Could not load setup status');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const runHeroSetup = async () => {
    setRunningTask('hero');
    try {
      const res = await axiosInstance.post('/admin/setup/hero-slides', { overwrite: false });
      const filled = res?.data?.filledCount ?? res?.filledCount ?? 0;
      toast.success(
        filled > 0
          ? `Loaded ${filled} homepage banner slot${filled > 1 ? 's' : ''}`
          : 'All three homepage banners are already set up'
      );
      await fetchStatus();
    } catch (err) {
      toast.error(err?.message || 'Failed to load hero banners');
    } finally {
      setRunningTask('');
    }
  };

  const runHindiNamesSetup = async () => {
    setRunningTask('hindi');
    try {
      const res = await axiosInstance.post('/admin/setup/hindi-names', { overwrite: false });
      const updated = res?.data?.updatedCount ?? res?.updatedCount ?? 0;
      toast.success(
        updated > 0
          ? `Added Hindi & Marathi names to ${updated} product${updated > 1 ? 's' : ''}`
          : 'All products already have Hindi & Marathi names'
      );
      await fetchStatus();
    } catch (err) {
      toast.error(err?.message || 'Failed to fill product names');
    } finally {
      setRunningTask('');
    }
  };

  const runDeliveryRulesSetup = async () => {
    setRunningTask('delivery');
    try {
      const res = await axiosInstance.post('/admin/setup/delivery-rules', {});
      const count = res?.data?.activeCount ?? res?.activeCount ?? 0;
      toast.success(`Delivery rules ready (${count} active)`);
      await fetchStatus();
    } catch (err) {
      toast.error(err?.message || 'Failed to check delivery rules');
    } finally {
      setRunningTask('');
    }
  };

  const handlePromoteSubmit = async (e) => {
    e.preventDefault();
    const email = promoteEmail.trim();
    if (!email) return;
    setRunningTask('promote');
    try {
      const res = await axiosInstance.post('/admin/setup/promote', { email });
      toast.success(res?.message || 'Super Admin updated');
      setPromoteEmail('');
      await fetchStatus();
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Could not promote account');
    } finally {
      setRunningTask('');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 neu-flat p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#0082CA]" />
            <h1 className="text-2xl font-black text-[var(--text-main)]">Store Setup</h1>
          </div>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Run one-time store tasks directly from here — no terminal or commands required.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchStatus}
          disabled={loading}
          className="flex items-center gap-2 neu-flat text-[var(--text-main)] px-4 py-2 rounded-xl text-xs font-bold hover:bg-[var(--hover)] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
      </div>

      {loading && !status ? (
        <div className="neu-flat rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          Checking store setup status...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 1. Hero Banners */}
          <div className="neu-flat rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0082CA]/10 text-[#0082CA] flex items-center justify-center">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">Load Hero Banners</h2>
                </div>
                <StatusBadge
                  ready={status?.heroSlides?.ready}
                  labelReady="3 / 3 Loaded"
                  labelPending={`${status?.heroSlides?.populatedCount ?? 0} / 3 Loaded`}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Loads the three default homepage banner images and links into Site Content without overwriting any banners you already replaced.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
              <Link href="/cms" className="text-xs font-semibold text-[#0082CA] hover:underline inline-flex items-center gap-1">
                Edit in Site Content <ArrowRight className="w-3 h-3" />
              </Link>
              <button
                type="button"
                disabled={runningTask === 'hero'}
                onClick={runHeroSetup}
                className="px-4 py-2 rounded-xl bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {runningTask === 'hero' ? 'Loading...' : status?.heroSlides?.ready ? 'Check & Fill Empty' : 'Load Three Banners'}
              </button>
            </div>
          </div>

          {/* 2. Hindi & Marathi Product Names */}
          <div className="neu-flat rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <Languages className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">Hindi &amp; Marathi Search Names</h2>
                </div>
                <StatusBadge
                  ready={status?.hindiNames?.ready}
                  labelReady="All Ready"
                  labelPending={`${status?.hindiNames?.missingCount ?? 0} Missing`}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Fills missing Hindi and Marathi product names across your {status?.hindiNames?.totalProducts ?? 0} products so customers searching in Hindi or Marathi find everything.
              </p>
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                disabled={runningTask === 'hindi'}
                onClick={runHindiNamesSetup}
                className="px-4 py-2 rounded-xl bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {runningTask === 'hindi' ? 'Updating...' : 'Fill Missing Names'}
              </button>
            </div>
          </div>

          {/* 3. Promote a Super Admin */}
          <div className="neu-flat rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Crown className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">Promote a Super Admin</h2>
                </div>
                <StatusBadge
                  ready={status?.superAdmins?.ready}
                  labelReady={`${status?.superAdmins?.count ?? 0} Active`}
                  labelPending="None Yet"
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Grant full Super Admin access to an existing registered account by email. For other staff roles (Admin, Support, Production), use Team &amp; Roles.
              </p>
              {status?.superAdmins?.accounts?.length > 0 && (
                <div className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-subtle)] px-3 py-2 rounded-lg border border-[var(--border)]">
                  Current: {status.superAdmins.accounts.map((a) => a.email).join(', ')}
                </div>
              )}
            </div>

            <form onSubmit={handlePromoteSubmit} className="space-y-2.5 pt-2 border-t border-[var(--border)]">
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={promoteEmail}
                  onChange={(e) => setPromoteEmail(e.target.value)}
                  placeholder="Enter account email..."
                  className="flex-1 min-w-0 px-3 py-2 text-xs bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
                />
                <button
                  type="submit"
                  disabled={runningTask === 'promote' || !promoteEmail.trim()}
                  className="px-4 py-2 rounded-xl bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  {runningTask === 'promote' ? 'Promoting...' : 'Promote'}
                </button>
              </div>
              <Link href="/team" className="text-xs font-semibold text-[#0082CA] hover:underline inline-flex items-center gap-1">
                Open Team &amp; Roles <ArrowRight className="w-3 h-3" />
              </Link>
            </form>
          </div>

          {/* 4. Default Delivery Rules */}
          <div className="neu-flat rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">Delivery Pricing Slabs</h2>
                </div>
                <StatusBadge
                  ready={status?.deliveryRules?.ready}
                  labelReady={`${status?.deliveryRules?.activeCount ?? 0} Active`}
                  labelPending="None Active"
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Makes sure Standard, Express, and Same-Day Mumbai delivery rules exist so checkout PIN code estimates always work.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
              <Link href="/delivery-rules" className="text-xs font-semibold text-[#0082CA] hover:underline inline-flex items-center gap-1">
                Edit Delivery Rules <ArrowRight className="w-3 h-3" />
              </Link>
              <button
                type="button"
                disabled={runningTask === 'delivery'}
                onClick={runDeliveryRulesSetup}
                className="px-4 py-2 rounded-xl bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {runningTask === 'delivery' ? 'Checking...' : 'Verify Default Rules'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
