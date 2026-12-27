'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Field, ImageField, LocaleSelector, SaveButton, getLocaleMeta, useCmsListFeedback } from './cmsShared.jsx';

const ICON_OPTIONS = [
  'ShieldCheck',
  'Truck',
  'Sparkles',
  'Headphones',
  'Clock',
  'Star',
  'Zap',
  'CreditCard',
  'CheckCircle',
];

export default function TrustStripTab({ trustItems, setTrustItems, onSave, isSaving }) {
  const [locale, setLocale] = useState('en');
  const { suffix, label } = getLocaleMeta(locale);
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const updateTrust = (index, field, value) => {
    const next = [...trustItems];
    next[index] = { ...next[index], [field]: value };
    setTrustItems(next);
  };
  const addTrust = () => {
    const nextIdx = trustItems.length;
    setTrustItems([
      ...trustItems,
      {
        icon: 'ShieldCheck',
        title: 'New Trust Item',
        title_hi: '',
        title_mr: '',
        description: '',
        description_hi: '',
        description_mr: '',
        isActive: true,
      },
    ]);
    announceAdded(`cms-trust-${nextIdx}`, `Pillar #${nextIdx + 1} added — click Save Trust Strip to publish`);
  };
  const removeTrust = (index) => {
    setTrustItems(trustItems.filter((_, i) => i !== index));
    announceRemoved(`Pillar #${index + 1} removed — click Save Trust Strip to apply`);
  };

  const titleKey = `title${suffix}`;
  const descKey = `description${suffix}`;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Trust Strip (Value Pillars)</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            The 4 icons and value statements that appear below the hero banner.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LocaleSelector current={locale} onChange={setLocale} />
          <button
            type="button"
            onClick={addTrust}
            className="px-4 py-2 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Item
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {trustItems.map((item, index) => {
          const trustId = `cms-trust-${index}`;
          return (
          <div key={index} id={trustId} className={`neu-flat rounded-xl p-5 space-y-4 group ${highlightClass(trustId)}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider">
                Pillar #{index + 1}
              </span>
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.isActive !== false)}
                    onChange={(e) => updateTrust(index, 'isActive', e.target.checked)}
                    className="accent-[#0082CA] rounded cursor-pointer"
                  />
                  Active
                </label>
                <button
                  type="button"
                  onClick={() => removeTrust(index)}
                  className="text-[var(--text-faint)] hover:text-rose-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Icon</label>
                <select
                  value={item.icon || 'ShieldCheck'}
                  onChange={(e) => updateTrust(index, 'icon', e.target.value)}
                  className="w-full px-3 py-2 neu-flat rounded-lg focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm text-[var(--text-main)] bg-[var(--bg-card)]"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <Field
                  label={`Title (${label})`}
                  value={item[titleKey]}
                  onChange={(v) => updateTrust(index, titleKey, v)}
                  placeholder={`Title in ${label}`}
                />
              </div>
            </div>

            <Field
              label={`Short Description (${label})`}
              value={item[descKey]}
              onChange={(v) => updateTrust(index, descKey, v)}
              placeholder={`Description in ${label}`}
            />

            <ImageField
              label="Custom Icon Image (optional)"
              value={item.iconUrl || ''}
              onChange={(v) => updateTrust(index, 'iconUrl', v)}
              emptyLabel="Using icon"
              help="Optional — upload a custom badge/icon image to override the built-in icon above."
            />
          </div>
          );
        })}
      </div>

      <SaveButton onClick={onSave} label="Save Trust Strip" isSaving={isSaving} />
    </div>
  );
}
