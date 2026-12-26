'use client';

import React, { useState } from 'react';
import { Field, LocaleSelector, SaveButton } from './cmsShared.jsx';

export default function BulkEnquiryTab({ bulkEnquiry, setBulkEnquiry, onSave, isSaving }) {
  const [bulkLocale, setBulkLocale] = useState('en');

  const badgeKey = bulkLocale === 'hi' ? 'badge_hi' : bulkLocale === 'mr' ? 'badge_mr' : 'badge';
  const titleKey = bulkLocale === 'hi' ? 'title_hi' : bulkLocale === 'mr' ? 'title_mr' : 'title';
  const subtitleKey = bulkLocale === 'hi' ? 'subtitle_hi' : bulkLocale === 'mr' ? 'subtitle_mr' : 'subtitle';
  const guaranteeKey = bulkLocale === 'hi' ? 'guarantee_hi' : bulkLocale === 'mr' ? 'guarantee_mr' : 'guarantee';
  const btnKey = bulkLocale === 'hi' ? 'buttonText_hi' : bulkLocale === 'mr' ? 'buttonText_mr' : 'buttonText';
  const langLabel = bulkLocale === 'hi' ? 'Hindi (हिंदी)' : bulkLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Bulk &amp; B2B Enquiry Copy</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Customize commercial wholesale quotes headline, tier discount claims, and guarantee notices.
          </p>
        </div>
        <LocaleSelector current={bulkLocale} onChange={setBulkLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-4">
        <span className="text-xs font-bold text-[var(--text-muted)] block pb-2 border-b border-[var(--border)]">
          Commercial Copy ({langLabel})
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Header Badge (${langLabel})`}
            value={bulkEnquiry[badgeKey] || ''}
            onChange={(v) => setBulkEnquiry({ ...bulkEnquiry, [badgeKey]: v })}
            placeholder="e.g. B2B & Corporate Printing"
          />
          <Field
            label={`Page Headline (${langLabel})`}
            value={bulkEnquiry[titleKey] || ''}
            onChange={(v) => setBulkEnquiry({ ...bulkEnquiry, [titleKey]: v })}
            placeholder="e.g. Volume Printing & Custom Bulk Quotes"
          />
        </div>
        <Field
          label={`Intro Subtitle (${langLabel})`}
          value={bulkEnquiry[subtitleKey] || ''}
          onChange={(v) => setBulkEnquiry({ ...bulkEnquiry, [subtitleKey]: v })}
          placeholder="Explain volume criteria and pricing incentives..."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Guarantee Note (${langLabel})`}
            value={bulkEnquiry[guaranteeKey] || ''}
            onChange={(v) => setBulkEnquiry({ ...bulkEnquiry, [guaranteeKey]: v })}
            placeholder="🔒 Strictly confidential. We never share enterprise artwork..."
          />
          <Field
            label={`Submit CTA Button Label (${langLabel})`}
            value={bulkEnquiry[btnKey] || ''}
            onChange={(v) => setBulkEnquiry({ ...bulkEnquiry, [btnKey]: v })}
            placeholder="e.g. Submit Commercial Quote"
          />
        </div>

        <div className="pt-3">
          <label className="block text-xs font-bold text-[var(--text-main)] mb-2">3 Advantage Badges</label>
          <div className="space-y-3">
            {(bulkEnquiry.benefits || []).map((b, bIdx) => (
              <div key={bIdx} className="p-3 neu-flat rounded-lg grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={b.title}
                  onChange={(e) => {
                    const nextB = [...bulkEnquiry.benefits];
                    nextB[bIdx] = { ...nextB[bIdx], title: e.target.value };
                    setBulkEnquiry({ ...bulkEnquiry, benefits: nextB });
                  }}
                  placeholder="Title"
                  className="text-xs font-bold text-[var(--text-main)] bg-transparent outline-none"
                />
                <input
                  type="text"
                  value={b.desc}
                  onChange={(e) => {
                    const nextB = [...bulkEnquiry.benefits];
                    nextB[bIdx] = { ...nextB[bIdx], desc: e.target.value };
                    setBulkEnquiry({ ...bulkEnquiry, benefits: nextB });
                  }}
                  placeholder="Description..."
                  className="md:col-span-2 text-xs text-[var(--text-muted)] bg-transparent outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save Bulk Enquiry Copy" isSaving={isSaving} />
    </div>
  );
}
