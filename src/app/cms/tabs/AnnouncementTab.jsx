'use client';

import React, { useState } from 'react';
import { Field, LocaleSelector, SaveButton } from './cmsShared.jsx';

export default function AnnouncementTab({ offerStrip, setOfferStrip, onSave, isSaving }) {
  const [offerLocale, setOfferLocale] = useState('en');

  const textKey = offerLocale === 'hi' ? 'text_hi' : offerLocale === 'mr' ? 'text_mr' : 'text';
  const badgeKey = offerLocale === 'hi' ? 'badge_hi' : offerLocale === 'mr' ? 'badge_mr' : 'badge';
  const linkKey = offerLocale === 'hi' ? 'linkLabel_hi' : offerLocale === 'mr' ? 'linkLabel_mr' : 'linkLabel';
  const langLabel = offerLocale === 'hi' ? 'Hindi (हिंदी)' : offerLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Announcement / Offer Strip</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Appears at the very top of the storefront above the main header. Dismissible per browser session.
          </p>
        </div>
        <LocaleSelector current={offerLocale} onChange={setOfferLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
          <div>
            <label className="text-sm font-bold text-[var(--text-main)] block">Strip Visibility</label>
            <p className="text-xs text-[var(--text-muted)]">Toggle this to show or hide the announcement bar across the site.</p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(offerStrip.isActive)}
            onChange={(e) => setOfferStrip({ ...offerStrip, isActive: e.target.checked })}
            className="w-5 h-5 accent-[#0082CA] rounded cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Badge Text (${langLabel})`}
            value={offerStrip[badgeKey] || ''}
            onChange={(v) => setOfferStrip({ ...offerStrip, [badgeKey]: v })}
            placeholder="e.g. SPECIAL OFFER, FLASH SALE"
          />
          <div>
            <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Color Theme</label>
            <select
              value={offerStrip.bgStyle || 'blue'}
              onChange={(e) => setOfferStrip({ ...offerStrip, bgStyle: e.target.value })}
              className="w-full px-3 py-2 neu-flat rounded-lg focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm text-[var(--text-main)] bg-[var(--bg-card)]"
            >
              <option value="blue">Blue / Brand Primary</option>
              <option value="dark">Midnight Dark (Slate 900)</option>
              <option value="amber">Warm Amber Gold</option>
              <option value="emerald">Emerald Green</option>
              <option value="crimson">Crimson Red</option>
            </select>
          </div>
        </div>

        <Field
          label={`Announcement Message (${langLabel})`}
          value={offerStrip[textKey] || ''}
          onChange={(v) => setOfferStrip({ ...offerStrip, [textKey]: v })}
          placeholder="e.g. Flat 40% OFF on all Bulk Orders | Free Pan-India Delivery"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Link Button Text (${langLabel})`}
            value={offerStrip[linkKey] || ''}
            onChange={(v) => setOfferStrip({ ...offerStrip, [linkKey]: v })}
            placeholder="e.g. Order Now, Shop Deals"
          />
          <Field
            label="Link Target URL"
            value={offerStrip.linkTarget}
            onChange={(v) => setOfferStrip({ ...offerStrip, linkTarget: v })}
            placeholder="/products or https://..."
          />
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save Announcement Strip" isSaving={isSaving} />
    </div>
  );
}
