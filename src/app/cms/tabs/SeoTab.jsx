'use client';

import React, { useState } from 'react';
import { Field, ImageField, LocaleSelector, SaveButton, TextAreaField } from './cmsShared.jsx';

const META_PAGES = [
  { id: 'home', label: 'Homepage' },
  { id: 'about', label: 'About Us' },
  { id: 'bulk', label: 'Bulk Enquiry' },
  { id: 'policies', label: 'Policies' },
];

export default function SeoTab({ pageMeta, setPageMeta, activeMetaPage, setActiveMetaPage, onSave, isSaving }) {
  const [seoLocale, setSeoLocale] = useState('en');

  const titleKey = seoLocale === 'hi' ? 'title_hi' : seoLocale === 'mr' ? 'title_mr' : 'title';
  const descKey = seoLocale === 'hi' ? 'description_hi' : seoLocale === 'mr' ? 'description_mr' : 'description';
  const kwKey = seoLocale === 'hi' ? 'keywords_hi' : seoLocale === 'mr' ? 'keywords_mr' : 'keywords';
  const langLabel = seoLocale === 'hi' ? 'Hindi (हिंदी)' : seoLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Page SEO Metadata &amp; OpenGraph</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Configure search engine titles, meta descriptions, and social share image cards for major storefront routes.
          </p>
        </div>
        <LocaleSelector current={seoLocale} onChange={setSeoLocale} />
      </div>

      {/* Subtabs for routes */}
      <div className="flex gap-2 border-b border-[var(--border)] pb-2 overflow-x-auto">
        {META_PAGES.map((pg) => (
          <button
            key={pg.id}
            type="button"
            onClick={() => setActiveMetaPage(pg.id)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeMetaPage === pg.id
                ? 'bg-[#0082CA] text-white shadow-xs'
                : 'neu-flat text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {pg.label}
          </button>
        ))}
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-4">
        <Field
          label={`Browser & Search Title (${langLabel})`}
          value={pageMeta[activeMetaPage]?.[titleKey] || ''}
          onChange={(v) =>
            setPageMeta({
              ...pageMeta,
              [activeMetaPage]: { ...pageMeta[activeMetaPage], [titleKey]: v },
            })
          }
          placeholder="e.g. Maza Printwala | Online Printing Services"
          help="Optimal length: 50-60 characters."
        />

        <TextAreaField
          label={`Search Meta Description (${langLabel})`}
          value={pageMeta[activeMetaPage]?.[descKey] || ''}
          onChange={(v) =>
            setPageMeta({
              ...pageMeta,
              [activeMetaPage]: { ...pageMeta[activeMetaPage], [descKey]: v },
            })
          }
          rows={3}
          placeholder="Search snippet summary..."
          help="Optimal length: 140-160 characters."
        />

        <Field
          label={`Keywords (${langLabel}, comma separated)`}
          value={pageMeta[activeMetaPage]?.[kwKey] || ''}
          onChange={(v) =>
            setPageMeta({
              ...pageMeta,
              [activeMetaPage]: { ...pageMeta[activeMetaPage], [kwKey]: v },
            })
          }
          placeholder="printing, visiting cards, bulk print, corporate gifting"
        />

        <ImageField
          label="Social Share / OG Image"
          value={pageMeta[activeMetaPage]?.ogImage}
          onChange={(url) =>
            setPageMeta({
              ...pageMeta,
              [activeMetaPage]: { ...pageMeta[activeMetaPage], ogImage: url },
            })
          }
          help="Recommended size: 1200x630px. Used by WhatsApp, Facebook, LinkedIn, Twitter preview cards."
        />
      </div>

      <SaveButton onClick={onSave} label={`Save ${activeMetaPage.toUpperCase()} Metadata`} isSaving={isSaving} />
    </div>
  );
}
