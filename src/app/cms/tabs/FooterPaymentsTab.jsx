'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { EMPTY_COLUMN } from '../cmsDefaults.js';
import { Field, LocaleSelector, SaveButton, TextAreaField, useCmsListFeedback } from './cmsShared.jsx';

export default function FooterPaymentsTab({ footer, setFooter, payments, setPayments, onSave, isSaving }) {
  const [paymentLocale, setPaymentLocale] = useState('en');
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const setFooterField = (field, value) => setFooter({ ...footer, [field]: value });
  const setSocial = (network, value) =>
    setFooter({ ...footer, social: { ...(footer.social || {}), [network]: value } });

  const togglePaymentBadge = (id) => {
    const nextBadges = (payments.badges || []).map((b) =>
      b.id === id ? { ...b, enabled: !b.enabled } : b
    );
    setPayments({ ...payments, badges: nextBadges });
  };

  const updateColumn = (ci, field, value) => {
    const next = [...footer.columns];
    next[ci] = { ...next[ci], [field]: value };
    setFooter({ ...footer, columns: next });
  };
  const addColumn = () => {
    const nextIdx = footer.columns.length;
    setFooter({ ...footer, columns: [...footer.columns, { ...EMPTY_COLUMN }] });
    announceAdded(`cms-footer-col-${nextIdx}`, `Footer column #${nextIdx + 1} added — click Save to publish`);
  };
  const removeColumn = (ci) => {
    setFooter({ ...footer, columns: footer.columns.filter((_, i) => i !== ci) });
    announceRemoved(`Footer column #${ci + 1} removed — click Save to apply`);
  };

  const updateLink = (ci, li, field, value) => {
    const next = [...footer.columns];
    const links = [...next[ci].links];
    links[li] = { ...links[li], [field]: value };
    next[ci] = { ...next[ci], links };
    setFooter({ ...footer, columns: next });
  };
  const addLink = (ci) => {
    const next = [...footer.columns];
    const nextLinkIdx = next[ci].links.length;
    next[ci] = { ...next[ci], links: [...next[ci].links, { label: '', href: '' }] };
    setFooter({ ...footer, columns: next });
    announceAdded(`cms-footer-link-${ci}-${nextLinkIdx}`, `Link row #${nextLinkIdx + 1} added — click Save to publish`);
  };
  const removeLink = (ci, li) => {
    const next = [...footer.columns];
    next[ci] = { ...next[ci], links: next[ci].links.filter((_, i) => i !== li) };
    setFooter({ ...footer, columns: next });
    announceRemoved(`Link row #${li + 1} removed — click Save to apply`);
  };

  const labelKey = paymentLocale === 'hi' ? 'label_hi' : paymentLocale === 'mr' ? 'label_mr' : 'label';
  const langLabel = paymentLocale === 'hi' ? 'Hindi (हिंदी)' : paymentLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-lg font-bold text-[var(--text-main)]">Footer Links &amp; Payment Badges</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Configure footer navigation columns, social URLs, and checkout trust payment badges.
        </p>
      </div>

      {/* Payment Strip Badges */}
      <div className="neu-flat rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-main)]">Payment Strip Badges</h3>
            <p className="text-xs text-[var(--text-muted)]">Toggle payment brand logos and customize localized badge labels.</p>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSelector current={paymentLocale} onChange={setPaymentLocale} />
            <label className="text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(payments.enabled !== false)}
                onChange={(e) => setPayments({ ...payments, enabled: e.target.checked })}
                className="accent-[#0082CA] rounded cursor-pointer"
              />
              Display Strip
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {(payments.badges || []).map((badge) => (
            <div
              key={badge.id}
              className={`p-3 neu-flat rounded-xl border flex flex-col gap-2 transition-all ${
                badge.enabled ? 'border-[#0082CA]/50 bg-[#0082CA]/5' : 'border-[var(--border)] opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--text-main)]">
                  <input
                    type="checkbox"
                    checked={Boolean(badge.enabled)}
                    onChange={() => togglePaymentBadge(badge.id)}
                    className="accent-[#0082CA] rounded cursor-pointer"
                  />
                  <span className="uppercase">{badge.id}</span>
                </label>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  {badge.enabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              <input
                type="text"
                value={badge[labelKey] || ''}
                onChange={(e) => {
                  const nextBadges = (payments.badges || []).map((b) =>
                    b.id === badge.id ? { ...b, [labelKey]: e.target.value } : b
                  );
                  setPayments({ ...payments, badges: nextBadges });
                }}
                placeholder={`Label (${langLabel})`}
                className="w-full px-2.5 py-1.5 neu-flat rounded-lg text-xs bg-[var(--bg-card)] text-[var(--text-main)] outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Footer Links & Social */}
      <div className="neu-flat rounded-xl p-6 space-y-4">
        <TextAreaField
          label="Brand Tagline"
          value={footer.tagline}
          onChange={(v) => setFooterField('tagline', v)}
          placeholder="Leave empty to use default description..."
          rows={2}
        />

        <div className="grid grid-cols-2 gap-4">
          <Field label="Support Phone Override" value={footer.supportPhone} onChange={(v) => setFooterField('supportPhone', v)} placeholder="+91 7700054984" />
          <Field label="Support Email Override" value={footer.supportEmail} onChange={(v) => setFooterField('supportEmail', v)} placeholder="imagemazaprintwala@gmail.com" />
        </div>

        <div className="pt-2 border-t border-[var(--border)]">
          <label className="block text-xs font-bold text-[var(--text-main)] mb-3">Social Links</label>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Facebook" value={footer.social?.facebook} onChange={(v) => setSocial('facebook', v)} placeholder="https://facebook.com/..." />
            <Field label="Instagram" value={footer.social?.instagram} onChange={(v) => setSocial('instagram', v)} placeholder="https://instagram.com/..." />
            <Field label="Twitter / X" value={footer.social?.twitter} onChange={(v) => setSocial('twitter', v)} placeholder="https://x.com/..." />
            <Field label="LinkedIn" value={footer.social?.linkedin} onChange={(v) => setSocial('linkedin', v)} placeholder="https://linkedin.com/in/..." />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-main)]">Custom Link Columns</h3>
          <p className="text-xs text-[var(--text-muted)]">Adding any column replaces the built-in Resources / Support links.</p>
        </div>
        <button
          type="button"
          onClick={addColumn}
          className="px-3 py-1.5 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Column
        </button>
      </div>

      {footer.columns.map((col, ci) => {
        const colId = `cms-footer-col-${ci}`;
        return (
        <div key={ci} id={colId} className={`neu-flat rounded-xl p-5 space-y-4 ${highlightClass(colId)}`}>
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-xs">
              <Field label={`Column ${ci + 1} Title`} value={col.title} onChange={(v) => updateColumn(ci, 'title', v)} placeholder="e.g. Corporate Services" />
            </div>
            <button type="button" onClick={() => removeColumn(ci)} className="text-[var(--text-faint)] hover:text-rose-600 p-2 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {col.links.map((link, li) => {
              const rowId = `cms-footer-link-${ci}-${li}`;
              return (
              <div key={li} id={rowId} className={`flex gap-3 items-center rounded-lg p-1 ${highlightClass(rowId)}`}>
                <input
                  type="text"
                  value={link.label || ''}
                  onChange={(e) => updateLink(ci, li, 'label', e.target.value)}
                  placeholder="Link Label"
                  className="flex-1 px-3 py-1.5 neu-flat rounded-lg text-xs outline-none bg-[var(--bg-card)] text-[var(--text-main)]"
                />
                <input
                  type="text"
                  value={link.href || ''}
                  onChange={(e) => updateLink(ci, li, 'href', e.target.value)}
                  placeholder="/path or https://..."
                  className="flex-1 px-3 py-1.5 neu-flat rounded-lg text-xs outline-none bg-[var(--bg-card)] text-[var(--text-main)]"
                />
                <button type="button" onClick={() => removeLink(ci, li)} className="text-[var(--text-faint)] hover:text-rose-600 p-1 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              );
            })}
            <button
              type="button"
              onClick={() => addLink(ci)}
              className="text-xs text-[#0082CA] font-bold hover:underline flex items-center gap-1 pt-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Link Row
            </button>
          </div>
        </div>
        );
      })}

      <SaveButton onClick={onSave} label="Save Footer & Payment Badges" isSaving={isSaving} />
    </div>
  );
}
