'use client';

import React, { useState } from 'react';
import { GripVertical, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { EMPTY_BANNER } from '../cmsDefaults.js';
import { Field, ImageField, LocaleSelector, SaveButton, getLocaleMeta, useCmsListFeedback } from './cmsShared.jsx';

export default function PromotionalBannersTab({ banners, setBanners, onSave, isSaving }) {
  const [locale, setLocale] = useState('en');
  const { suffix, label } = getLocaleMeta(locale);
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const updateBanner = (index, field, value) => {
    const next = [...banners];
    next[index] = { ...next[index], [field]: value };
    setBanners(next);
  };
  const addBanner = () => {
    const nextIdx = banners.length;
    setBanners([...banners, { ...EMPTY_BANNER }]);
    announceAdded(`cms-banner-${nextIdx}`, `Banner #${nextIdx + 1} added — click Save Promotional Banners to publish`);
  };
  const removeBanner = (index) => {
    setBanners(banners.filter((_, i) => i !== index));
    announceRemoved(`Banner #${index + 1} removed — click Save Promotional Banners to apply`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Promotional Banners</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Rendered directly under the hero on the storefront homepage. Leave list empty to hide section.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LocaleSelector current={locale} onChange={setLocale} />
          <button
            type="button"
            onClick={addBanner}
            className="px-4 py-2 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Banner
          </button>
        </div>
      </div>

      {banners.length === 0 ? (
        <div className="neu-flat rounded-xl p-10 text-center">
          <ImageIcon className="w-8 h-8 mx-auto mb-3 text-[var(--text-faint)]" />
          <p className="text-sm font-bold text-[var(--text-main)]">No banners yet</p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Add a banner to show promotional cards under the hero banner.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((banner, index) => {
            const badgeKey = `badge${suffix}`;
            const titleKey = `title${suffix}`;
            const subtitleKey = `subtitle${suffix}`;
            const ctaKey = `ctaText${suffix}`;
            const bannerId = `cms-banner-${index}`;
            return (
              <div key={index} id={bannerId} className={`neu-flat rounded-xl p-4 flex gap-4 group ${highlightClass(bannerId)}`}>
                <div className="cursor-move pt-2 text-[var(--text-faint)]">
                  <GripVertical className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-4">
                  <ImageField
                    label="Banner Image"
                    value={banner.image}
                    onChange={(v) => updateBanner(index, 'image', v)}
                    emptyLabel="No banner"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label={`Badge (${label}, pill above title)`}
                      value={banner[badgeKey]}
                      onChange={(v) => updateBanner(index, badgeKey, v)}
                      placeholder={`Badge in ${label}`}
                    />
                    <Field
                      label={`Title (${label})`}
                      value={banner[titleKey]}
                      onChange={(v) => updateBanner(index, titleKey, v)}
                      placeholder={`Title in ${label}`}
                    />
                    <Field
                      label={`Subtitle (${label})`}
                      value={banner[subtitleKey]}
                      onChange={(v) => updateBanner(index, subtitleKey, v)}
                      placeholder={`Subtitle in ${label}`}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Field
                        label={`CTA Text (${label})`}
                        value={banner[ctaKey]}
                        onChange={(v) => updateBanner(index, ctaKey, v)}
                        placeholder={`Button in ${label}`}
                      />
                      <Field
                        label="CTA Link"
                        value={banner.ctaLink}
                        onChange={(v) => updateBanner(index, 'ctaLink', v)}
                        placeholder="/products"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeBanner(index)}
                  className="p-2 h-fit text-[var(--text-faint)] hover:text-rose-600 neu-flat rounded-lg transition-colors mt-1 opacity-75 group-hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <SaveButton onClick={onSave} label="Save Promotional Banners" isSaving={isSaving} />
    </div>
  );
}
