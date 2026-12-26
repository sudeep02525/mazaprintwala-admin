'use client';

import React from 'react';
import { GripVertical, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { EMPTY_BANNER } from '../cmsDefaults.js';
import { Field, ImageField, SaveButton } from './cmsShared.jsx';

export default function PromotionalBannersTab({ banners, setBanners, onSave, isSaving }) {
  const updateBanner = (index, field, value) => {
    const next = [...banners];
    next[index] = { ...next[index], [field]: value };
    setBanners(next);
  };
  const addBanner = () => setBanners([...banners, { ...EMPTY_BANNER }]);
  const removeBanner = (index) => setBanners(banners.filter((_, i) => i !== index));

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Promotional Banners</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Rendered directly under the hero on the storefront homepage. Leave list empty to hide section.
          </p>
        </div>
        <button
          type="button"
          onClick={addBanner}
          className="px-4 py-2 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Banner
        </button>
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
          {banners.map((banner, index) => (
            <div key={index} className="neu-flat rounded-xl p-4 flex gap-4 group">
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
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Badge (pill above title)" value={banner.badge} onChange={(v) => updateBanner(index, 'badge', v)} placeholder="e.g. Limited Offer" />
                  <Field label="Title" value={banner.title} onChange={(v) => updateBanner(index, 'title', v)} placeholder="e.g. Flat 40% OFF" />
                  <Field label="Subtitle" value={banner.subtitle} onChange={(v) => updateBanner(index, 'subtitle', v)} placeholder="e.g. Valid on bulk corporate orders" />
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="CTA Text" value={banner.ctaText} onChange={(v) => updateBanner(index, 'ctaText', v)} placeholder="Claim Offer" />
                    <Field label="CTA Link" value={banner.ctaLink} onChange={(v) => updateBanner(index, 'ctaLink', v)} placeholder="/products" />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeBanner(index)}
                className="p-2 h-fit text-[var(--text-faint)] hover:text-rose-600 neu-flat rounded-lg transition-colors mt-1 opacity-0 group-hover:opacity-100 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <SaveButton onClick={onSave} label="Save Promotional Banners" isSaving={isSaving} />
    </div>
  );
}
