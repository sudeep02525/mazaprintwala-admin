'use client';

import React, { useState } from 'react';
import { Field, ImageField, LocaleSelector, SaveButton, TextAreaField } from './cmsShared.jsx';

export default function AboutTab({ aboutPage, setAboutPage, onSave, isSaving }) {
  const [aboutLocale, setAboutLocale] = useState('en');

  const badgeKey = aboutLocale === 'hi' ? 'badge_hi' : aboutLocale === 'mr' ? 'badge_mr' : 'badge';
  const titleKey = aboutLocale === 'hi' ? 'title_hi' : aboutLocale === 'mr' ? 'title_mr' : 'title';
  const subtitleKey = aboutLocale === 'hi' ? 'subtitle_hi' : aboutLocale === 'mr' ? 'subtitle_mr' : 'subtitle';
  const storyKey = aboutLocale === 'hi' ? 'story_hi' : aboutLocale === 'mr' ? 'story_mr' : 'story';
  const langLabel = aboutLocale === 'hi' ? 'Hindi (हिंदी)' : aboutLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">About Us Page Content</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Manage the public /about page story, machinery credentials, statistics, and brand values.
          </p>
        </div>
        <LocaleSelector current={aboutLocale} onChange={setAboutLocale} />
      </div>

      <div className="space-y-6">
        <div className="neu-flat rounded-xl p-6 space-y-4">
          <span className="text-xs font-bold text-[var(--text-muted)] block pb-2 border-b border-[var(--border)]">
            Header &amp; Story Copy ({langLabel})
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label={`Badge Text (${langLabel})`}
              value={aboutPage[badgeKey] || ''}
              onChange={(v) => setAboutPage({ ...aboutPage, [badgeKey]: v })}
              placeholder="e.g. About Maza Printwala"
            />
            <Field
              label={`Main Headline (${langLabel})`}
              value={aboutPage[titleKey] || ''}
              onChange={(v) => setAboutPage({ ...aboutPage, [titleKey]: v })}
              placeholder="e.g. Precision Industrial Printing"
            />
          </div>
          <Field
            label={`Subtitle / Intro (${langLabel})`}
            value={aboutPage[subtitleKey] || ''}
            onChange={(v) => setAboutPage({ ...aboutPage, [subtitleKey]: v })}
            placeholder="Brief overview summary..."
          />
          <TextAreaField
            label={`Company Story Narrative (${langLabel})`}
            value={aboutPage[storyKey] || ''}
            onChange={(v) => setAboutPage({ ...aboutPage, [storyKey]: v })}
            rows={6}
            placeholder="Detailed story paragraphs..."
            help="Double line breaks create separate paragraphs on the storefront."
          />
        </div>

        <div className="neu-flat rounded-xl p-6 space-y-4">
          <span className="text-xs font-bold text-[var(--text-muted)] block pb-2 border-b border-[var(--border)]">
            Story Visual Media &amp; Stats
          </span>
          <ImageField
            label="About Story Image"
            value={aboutPage.storyImage}
            onChange={(url) => setAboutPage({ ...aboutPage, storyImage: url })}
            help="Recommended dimensions: 900x700px JPEG/WebP."
          />

          <div className="pt-2">
            <label className="block text-xs font-bold text-[var(--text-main)] mb-2">4 Key Performance Counters</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(aboutPage.stats || []).map((st, sIdx) => (
                <div key={sIdx} className="p-3 neu-flat rounded-lg space-y-2">
                  <input
                    type="text"
                    value={st.value}
                    onChange={(e) => {
                      const nextStats = [...aboutPage.stats];
                      nextStats[sIdx] = { ...nextStats[sIdx], value: e.target.value };
                      setAboutPage({ ...aboutPage, stats: nextStats });
                    }}
                    placeholder="50,000+"
                    className="w-full text-xs font-black text-[#0082CA] bg-transparent outline-none"
                  />
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => {
                      const nextStats = [...aboutPage.stats];
                      nextStats[sIdx] = { ...nextStats[sIdx], label: e.target.value };
                      setAboutPage({ ...aboutPage, stats: nextStats });
                    }}
                    placeholder="Happy Clients"
                    className="w-full text-[11px] font-bold text-[var(--text-muted)] bg-transparent outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="neu-flat rounded-xl p-6 space-y-4">
          <span className="text-xs font-bold text-[var(--text-muted)] block pb-2 border-b border-[var(--border)]">
            3 Core Pillars / Values
          </span>
          <div className="space-y-3">
            {(aboutPage.values || []).map((val, vIdx) => (
              <div key={vIdx} className="p-3 neu-flat rounded-lg grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={val.title}
                  onChange={(e) => {
                    const nextVals = [...aboutPage.values];
                    nextVals[vIdx] = { ...nextVals[vIdx], title: e.target.value };
                    setAboutPage({ ...aboutPage, values: nextVals });
                  }}
                  placeholder="Pillar Title"
                  className="text-xs font-bold text-[var(--text-main)] bg-transparent outline-none"
                />
                <input
                  type="text"
                  value={val.desc}
                  onChange={(e) => {
                    const nextVals = [...aboutPage.values];
                    nextVals[vIdx] = { ...nextVals[vIdx], desc: e.target.value };
                    setAboutPage({ ...aboutPage, values: nextVals });
                  }}
                  placeholder="Short description..."
                  className="md:col-span-2 text-xs text-[var(--text-muted)] bg-transparent outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save About Page" isSaving={isSaving} />
    </div>
  );
}
