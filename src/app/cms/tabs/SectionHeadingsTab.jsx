'use client';

import React, { useState } from 'react';
import { Field, LocaleSelector, SaveButton } from './cmsShared.jsx';

const COUNT_OPTIONS = [4, 8, 12];

const SECTIONS = [
  { key: 'bestSellers', countKey: 'bestSellersCount', heading: 'Best Sellers Section', titlePh: 'Best Selling Products', subPh: 'Most ordered commercial print and merchandise products' },
  { key: 'newArrivals', countKey: 'newArrivalsCount', heading: 'New Arrivals Section', titlePh: 'New Arrivals & Fresh Templates', subPh: 'Fresh new templates and products' },
  { key: 'corporate', heading: 'Corporate & Business Printing', titlePh: 'Corporate Essentials & Gifting', subPh: 'Bulk corporate solutions with custom GST invoicing' },
  { key: 'trending', countKey: 'trendingCount', heading: 'Trending / Top Rated Section', titlePh: 'Trending Print Catalogue', subPh: 'Top rated commercial solutions popular this month' },
];

function ProductCountSelect({ label = 'Products to show', value, onChange }) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <label className="text-[11px] font-bold text-[var(--text-muted)]">{label}:</label>
      <select
        value={Number(value) || 8}
        onChange={(e) => onChange(Number(e.target.value))}
        className="px-2.5 py-1 neu-flat rounded-lg text-xs font-bold text-[var(--text-main)] bg-[var(--bg-card)] outline-none focus:ring-2 focus:ring-[var(--border-strong)] cursor-pointer"
      >
        {COUNT_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n} cards
          </option>
        ))}
      </select>
    </div>
  );
}

export default function SectionHeadingsTab({ homeHeadings, setHomeHeadings, onSave, isSaving }) {
  const [headingsLocale, setHeadingsLocale] = useState('en');

  const suffix = headingsLocale === 'hi' ? '_hi' : headingsLocale === 'mr' ? '_mr' : '';
  const langLabel = headingsLocale === 'hi' ? 'Hindi (हिंदी)' : headingsLocale === 'mr' ? 'Marathi (मराठी)' : 'English';
  const fKey = (name) => `${name}${suffix}`;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Home Section Headings</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Customize the titles, subtitles, and card counts rendered for each storefront product section on the homepage.
          </p>
        </div>
        <LocaleSelector current={headingsLocale} onChange={setHeadingsLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0082CA]">Top Picks (Featured Slider)</h3>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Horizontal slider shown above Best Sellers.</p>
          </div>
          <ProductCountSelect
            value={homeHeadings.topPicksCount}
            onChange={(n) => setHomeHeadings({ ...homeHeadings, topPicksCount: n })}
          />
        </div>

        {SECTIONS.map((sec, idx) => (
          <div key={sec.key} className={`space-y-3 ${idx > 0 ? 'pt-4 border-t border-[var(--border)]' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0082CA]">{sec.heading}</h3>
              {sec.countKey && (
                <ProductCountSelect
                  value={homeHeadings[sec.countKey]}
                  onChange={(n) => setHomeHeadings({ ...homeHeadings, [sec.countKey]: n })}
                />
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label={`Section Title (${langLabel})`}
                value={homeHeadings[fKey(`${sec.key}Title`)] || ''}
                onChange={(v) => setHomeHeadings({ ...homeHeadings, [fKey(`${sec.key}Title`)]: v })}
                placeholder={sec.titlePh}
              />
              <Field
                label={`Section Subtitle (${langLabel})`}
                value={homeHeadings[fKey(`${sec.key}Subtitle`)] || ''}
                onChange={(v) => setHomeHeadings({ ...homeHeadings, [fKey(`${sec.key}Subtitle`)]: v })}
                placeholder={sec.subPh}
              />
            </div>
          </div>
        ))}

        <div className="space-y-3 pt-4 border-t border-[var(--border)]">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0082CA]">Popular Searches Bar</h3>
          <Field
            label={`Section Title (${langLabel})`}
            value={homeHeadings[fKey('popularSearchesTitle')] || ''}
            onChange={(v) => setHomeHeadings({ ...homeHeadings, [fKey('popularSearchesTitle')]: v })}
            placeholder="Popular Searches"
          />
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save Section Headings" isSaving={isSaving} />
    </div>
  );
}
