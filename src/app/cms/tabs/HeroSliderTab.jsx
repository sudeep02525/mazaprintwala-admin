'use client';

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { EMPTY_SLIDE, HERO_SLOTS, normalizeHeroSlides } from '../cmsDefaults.js';
import { Field, ImageField, LocaleSelector, SaveButton, getLocaleMeta, useCmsListFeedback } from './cmsShared.jsx';

export default function HeroSliderTab({ heroSlides, setHeroSlides, updateSlide, onSave, isSaving }) {
  const [locale, setLocale] = useState('en');
  const { suffix, label } = getLocaleMeta(locale);
  const { announceRemoved } = useCmsListFeedback();

  const clearSlide = (index) => {
    const next = normalizeHeroSlides(heroSlides);
    next[index] = { ...EMPTY_SLIDE };
    setHeroSlides(next);
    announceRemoved(`Slide ${index + 1} cleared — click Save Hero Slider to apply`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Hero Slider</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            The homepage has three fixed banner positions: Large left, Top right, and Bottom right. Switch tabs to edit English, Hindi, and Marathi copy.
          </p>
        </div>
        <LocaleSelector current={locale} onChange={setLocale} />
      </div>

      <div className="space-y-4">
        {HERO_SLOTS.map((slot) => {
          const slide = heroSlides[slot.index] || EMPTY_SLIDE;
          const titleKey = `title${suffix}`;
          const subtitleKey = `subtitle${suffix}`;
          const ctaKey = `ctaText${suffix}`;
          return (
            <div key={slot.index} className="neu-flat rounded-xl p-4 flex gap-4 group items-start">
              <div className="pt-1 shrink-0 flex flex-col items-center gap-1.5 min-w-[74px]">
                <span className="w-7 h-7 rounded-lg bg-[#0082CA]/10 text-[#0082CA] font-extrabold text-xs flex items-center justify-center border border-[#0082CA]/20">
                  {slot.number}
                </span>
                <span className="text-[11px] font-bold text-[var(--text-main)] text-center leading-tight">
                  {slot.position}
                </span>
              </div>
              <div className="flex-1 space-y-4 min-w-0">
                <ImageField
                  label={`Slide ${slot.number} Image (${slot.position})`}
                  value={slide.image}
                  onChange={(v) => updateSlide(slot.index, 'image', v)}
                  emptyLabel="Built-in banner"
                  help="Upload replaces the image in Cloudinary; Delete reverts this slot to the built-in banner."
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label={`Title (${label})`}
                    value={slide[titleKey]}
                    onChange={(v) => updateSlide(slot.index, titleKey, v)}
                    placeholder={`Heading in ${label}`}
                  />
                  <Field
                    label={`Subtitle (${label})`}
                    value={slide[subtitleKey]}
                    onChange={(v) => updateSlide(slot.index, subtitleKey, v)}
                    placeholder={`Subtitle in ${label}`}
                  />
                  <Field
                    label={`CTA Text (${label})`}
                    value={slide[ctaKey]}
                    onChange={(v) => updateSlide(slot.index, ctaKey, v)}
                    placeholder={`Button text in ${label}`}
                  />
                  <Field
                    label="CTA Link"
                    value={slide.ctaLink}
                    onChange={(v) => updateSlide(slot.index, 'ctaLink', v)}
                    placeholder={slot.defaultLink}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => clearSlide(slot.index)}
                title="Clear image and text (reverts slot to built-in banner)"
                aria-label={`Clear slide ${slot.number} (${slot.position})`}
                className="p-2 h-fit text-[var(--text-faint)] hover:text-rose-600 neu-flat rounded-lg transition-colors mt-1 opacity-75 group-hover:opacity-100 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      <SaveButton onClick={onSave} label="Save Hero Slider" isSaving={isSaving} />
    </div>
  );
}
