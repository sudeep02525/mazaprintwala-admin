'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Crown, ShieldCheck, Search, Lock, Users, UserPlus, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/axiosInstance.js';
import RefreshButton from '../../components/common/RefreshButton.jsx';
import { useAdminAuthStore } from '../../store/adminAuthStore.js';
import { getErrorMessage } from '../../lib/devkit.js';
import {
  STAFF_ROLE_OPTIONS,
  getRoleLabel,
  isStaffRole,
} from '../../utils/permissions.js';

const ROLE_BADGE_CLASS = {
  SUPER_ADMIN: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  ADMIN: 'bg-[#0082CA]/15 text-[#0082CA] border-[#0082CA]/30',
  SUPPORT: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  PRODUCTION: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
};

export default function TeamAndRolesPage() {
  const currentUser = useAdminAuthStore((s) => s.user);
  const currentUserId = String(currentUser?.id || currentUser?._id || '');
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';

  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    SUPER_ADMIN: 0,
    ADMIN: 0,
    SUPPORT: 0,
    PRODUCTION: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL'); // ALL | SUPER_ADMIN | ADMIN | SUPPORT | PRODUCTION

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newRole, setNewRole] = useState('ADMIN');
  const [creating, setCreating] = useState(false);

  const fetchTeam = useCallback(async (query = '') => {
    setLoading(true);
    try {
      const qs = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : '';
      const res = await axiosInstance.get(`/admin/team${qs}`);
      const payload = res?.data || res;
      setUsers((payload?.users || []).filter((u) => isStaffRole(u.role)));
      if (payload?.summary) {
        setSummary(payload.summary);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load team accounts'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      axiosInstance
        .get(`/admin/team${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`)
        .then((res) => {
          if (!active) return;
          const payload = res?.data || res;
          setUsers((payload?.users || []).filter((u) => isStaffRole(u.role)));
          if (payload?.summary) setSummary(payload.summary);
        })
        .catch((err) => {
          if (active) toast.error(getErrorMessage(err, 'Failed to load team accounts'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  const handleRoleChange = async (member, nextRole) => {
    if (!member?._id || member.role === nextRole || !isStaffRole(nextRole)) return;
    setUpdatingId(member._id);
    try {
      await axiosInstance.patch(`/admin/users/${member._id}/role`, { role: nextRole });
      toast.success(`${member.name || member.email} is now ${getRoleLabel(nextRole)}`);
      await fetchTeam(search);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update role'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    const email = newEmail.trim().toLowerCase();
    const password = newPassword;
    if (!isSuperAdmin || !email || password.length < 6 || creating) {
      if (password.length > 0 && password.length < 6) {
        toast.error('Password must be at least 6 characters');
      }
      return;
    }

    setCreating(true);
    try {
      await axiosInstance.post('/admin/team', {
        name: newName.trim() || undefined,
        email,
        password,
        role: newRole,
      });
      toast.success(`${email} created as ${getRoleLabel(newRole)}`);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('ADMIN');
      await fetchTeam(search);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create staff account'));
    } finally {
      setCreating(false);
    }
  };

  const superAdminCount = summary.SUPER_ADMIN || users.filter((u) => u.role === 'SUPER_ADMIN').length;

  const filteredUsers = users.filter((u) => {
    if (roleFilter === 'ALL') return isStaffRole(u.role);
    return u.role === roleFilter;
  });

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 neu-flat p-6 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#0082CA]" />
            <h1 className="text-2xl font-black text-[var(--text-main)]">Team &amp; Roles</h1>
          </div>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Staff accounts only (Super Admin, Admin, Support, Production). Only Super Admin can create new admin accounts or change staff roles.
          </p>
        </div>
        <RefreshButton
          onClick={() => fetchTeam(search)}
          loading={loading}
          label="Refresh"
          iconClassName="w-3.5 h-3.5"
          className="flex items-center gap-2 neu-flat text-[var(--text-main)] px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-[var(--hover)]"
        />
      </div>

      {/* Staff Role Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STAFF_ROLE_OPTIONS.map((r) => (
          <div
            key={r.value}
            className="neu-flat rounded-xl p-4 flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-main)]">{r.label}</span>
              {r.value === 'SUPER_ADMIN' && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
            </div>
            <div className="text-xl font-black text-[var(--text-main)]">
              {summary[r.value] ?? 0}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-snug">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Create New Admin / Staff Account (Super Admin only) */}
      {isSuperAdmin && (
        <form
          onSubmit={handleCreateAdmin}
          className="neu-flat p-5 rounded-2xl space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
            <UserPlus className="w-4 h-4 text-[#0082CA]" />
            <span>Create New Admin / Staff Account</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name (optional)"
              className="px-3.5 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email address *"
              className="px-3.5 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password (min 6 chars) *"
                className="w-full pl-3.5 pr-9 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <select
              aria-label="New staff role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--bg-card)] border border-[var(--border-strong)] text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] cursor-pointer"
            >
              {STAFF_ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={creating || !newEmail.trim() || newPassword.length < 6}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0082CA] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Staff Role Filter Toolbar */}
      <div className="neu-flat p-4 rounded-xl flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-faint)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff by name, email, or phone..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-[var(--bg-subtle)] p-1 rounded-xl border border-[var(--border)]">
          {[
            { id: 'ALL', label: 'All Staff' },
            ...STAFF_ROLE_OPTIONS.map((r) => ({ id: r.value, label: r.label })),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                roleFilter === tab.id
                  ? 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Accounts Table */}
      <div className="neu-flat rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-[11px] uppercase font-extrabold tracking-wider border-b border-[var(--border)]">
                <th className="py-3.5 px-6">Staff Member</th>
                <th className="py-3.5 px-6">Current Role</th>
                <th className="py-3.5 px-6">Joined</th>
                <th className="py-3.5 px-6 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-[var(--text-muted)] text-xs">
                    Loading staff members...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-[var(--text-muted)] text-xs">
                    <Users className="w-6 h-6 mx-auto mb-2 opacity-40" />
                    No matching staff accounts found. Use &ldquo;Create New Admin / Staff Account&rdquo; above to add one.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((member) => {
                  const isSelf = currentUserId && String(member._id) === currentUserId;
                  const isLastSuperAdmin = member.role === 'SUPER_ADMIN' && superAdminCount <= 1;
                  const isLocked = isSelf || isLastSuperAdmin;

                  return (
                    <tr key={member._id} className="hover:bg-[var(--hover)]/60 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] border border-[var(--border)] flex items-center justify-center font-bold text-xs text-[var(--text-main)] shrink-0">
                            {member.role === 'SUPER_ADMIN' ? (
                              <Crown className="w-4 h-4 text-amber-500" />
                            ) : (
                              (member.name?.[0] || 'U').toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[var(--text-main)] truncate">
                                {member.name || 'Unnamed Staff'}
                              </span>
                              {isSelf && (
                                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 shrink-0">
                                  YOU
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-muted)] truncate">{member.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            ROLE_BADGE_CLASS[member.role] || 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border)]'
                          }`}
                        >
                          {member.role === 'SUPER_ADMIN' && <Crown className="w-3 h-3" />}
                          {getRoleLabel(member.role)}
                        </span>
                      </td>

                      <td className="py-3.5 px-6 text-xs text-[var(--text-muted)]">
                        {member.createdAt
                          ? new Date(member.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '-'}
                      </td>

                      <td className="py-3.5 px-6 text-right">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                            <Lock className="w-3.5 h-3.5" />
                            {isSelf ? 'Locked (You)' : 'Last Super Admin'}
                          </span>
                        ) : (
                          <select
                            aria-label={`Role for ${member.email}`}
                            value={member.role}
                            disabled={updatingId === member._id}
                            onChange={(e) => handleRoleChange(member, e.target.value)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--bg-card)] border border-[var(--border-strong)] text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] cursor-pointer disabled:opacity-50"
                          >
                            {STAFF_ROLE_OPTIONS.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        )}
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
