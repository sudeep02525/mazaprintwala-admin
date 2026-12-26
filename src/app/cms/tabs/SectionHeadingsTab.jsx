'use client';

import React, { useState } from 'react';
import { Field, LocaleSelector, SaveButton } from './cmsShared.jsx';

const SECTIONS = [
  { key: 'bestSellers', heading: 'Best Sellers Section', titlePh: 'Best Selling Products', subPh: 'Most ordered commercial print and merchandise products' },
  { key: 'newArrivals', heading: 'New Arrivals Section', titlePh: 'New Arrivals & Fresh Templates', subPh: 'Fresh new templates and products' },
  { key: 'corporate', heading: 'Corporate & Business Printing', titlePh: 'Corporate Essentials & Gifting', subPh: 'Bulk corporate solutions with custom GST invoicing' },
  { key: 'trending', heading: 'Trending / Top Rated Section', titlePh: 'Trending Print Catalogue', subPh: 'Top rated commercial solutions popular this month' },
];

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
            Customize the titles and subtitles rendered above each major storefront product section on the homepage.
          </p>
        </div>
        <LocaleSelector current={headingsLocale} onChange={setHeadingsLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-6">
        {SECTIONS.map((sec, idx) => (
          <div key={sec.key} className={`space-y-3 ${idx > 0 ? 'pt-4 border-t border-[var(--border)]' : ''}`}>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0082CA]">{sec.heading}</h3>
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
