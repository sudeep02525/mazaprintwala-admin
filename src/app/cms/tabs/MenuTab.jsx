'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { LocaleSelector, SaveButton, useCmsListFeedback } from './cmsShared.jsx';

export default function MenuTab({ navMenu, setNavMenu, allCategories = [], onSave, isSaving }) {
  const [menuLocale, setMenuLocale] = useState('en');
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const langLabel = menuLocale === 'hi' ? 'Hindi (हिंदी)' : menuLocale === 'mr' ? 'Marathi (मराठी)' : 'English';
  const linkLabelKey = menuLocale === 'hi' ? 'label_hi' : menuLocale === 'mr' ? 'label_mr' : 'label';
  const linkBadgeKey = menuLocale === 'hi' ? 'badge_hi' : menuLocale === 'mr' ? 'badge_mr' : 'badge';

  const moveSlug = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= (navMenu.orderedSlugs || []).length) return;
    const nextOrder = [...navMenu.orderedSlugs];
    const temp = nextOrder[target];
    nextOrder[target] = nextOrder[idx];
    nextOrder[idx] = temp;
    setNavMenu({ ...navMenu, orderedSlugs: nextOrder });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Navigation &amp; Mega Menu Sequence</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Control which categories appear first in the horizontal header strip and mega menu dropdown.
          </p>
        </div>
        <LocaleSelector current={menuLocale} onChange={setMenuLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-6">
        <div>
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)] mb-3">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              Category Sequence &amp; Visibility
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              Editing labels in: <strong className="text-[#0082CA]">{langLabel}</strong>
            </span>
          </div>
          <div className="space-y-2">
            {(navMenu.orderedSlugs || []).map((slug, idx) => {
              const catObj = allCategories.find((c) => c.slug === slug);
              const defaultName = catObj?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
              const isHidden = (navMenu.hiddenSlugs || []).includes(slug);
              const overrideKey = menuLocale === 'hi' ? `${slug}_hi` : menuLocale === 'mr' ? `${slug}_mr` : slug;

              return (
                <div
                  key={slug}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg border transition-all ${
                    isHidden ? 'neu-flat/40 border-dashed border-[var(--border)] opacity-60' : 'neu-flat border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-[#0082CA] w-6">{idx + 1}.</span>
                    <div>
                      <span className="text-xs font-bold text-[var(--text-main)]">{defaultName}</span>
                      <span className="text-[10px] text-[var(--text-muted)] ml-2">({slug})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    <input
                      type="text"
                      value={navMenu.labels?.[overrideKey] || ''}
                      onChange={(e) => {
                        const nextLabels = { ...(navMenu.labels || {}), [overrideKey]: e.target.value };
                        setNavMenu({ ...navMenu, labels: nextLabels });
                      }}
                      placeholder={`Label (${langLabel})`}
                      className="px-2.5 py-1 text-xs neu-flat rounded-md bg-[var(--bg-card)] text-[var(--text-main)] outline-none w-32 sm:w-36"
                    />
                    <label className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!isHidden}
                        onChange={(e) => {
                          const currentHidden = navMenu.hiddenSlugs || [];
                          const nextHidden = e.target.checked
                            ? currentHidden.filter((s) => s !== slug)
                            : [...currentHidden, slug];
                          setNavMenu({ ...navMenu, hiddenSlugs: nextHidden });
                        }}
                        className="accent-[#0082CA] rounded cursor-pointer"
                      />
                      Visible
                    </label>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSlug(idx, -1)}
                      className="p-1 text-[var(--text-faint)] hover:text-[var(--text-main)] disabled:opacity-20 cursor-pointer"
                      title="Move Up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === navMenu.orderedSlugs.length - 1}
                      onClick={() => moveSlug(idx, 1)}
                      className="p-1 text-[var(--text-faint)] hover:text-[var(--text-main)] disabled:opacity-20 cursor-pointer"
                      title="Move Down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border)]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                Custom Header Navigation Links
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Direct shortcuts shown in header alongside categories (e.g. Bulk Enquiry, About Us).
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const existing = navMenu.customLinks || [];
                const nextIdx = existing.length;
                const nextLinks = [
                  ...existing,
                  { label: 'New Link', href: '/', badge: '', enabled: true },
                ];
                setNavMenu({ ...navMenu, customLinks: nextLinks });
                announceAdded(`cms-menu-link-${nextIdx}`, `Link #${nextIdx + 1} added — click Save Menu Sequence to publish`);
              }}
              className="px-3 py-1.5 neu-flat text-xs font-bold text-[#0082CA] rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Link
            </button>
          </div>

          <div className="space-y-3">
            {(navMenu.customLinks || []).map((link, lIdx) => {
              const linkId = `cms-menu-link-${lIdx}`;
              return (
              <div key={lIdx} id={linkId} className={`p-3 neu-flat rounded-xl space-y-2 ${highlightClass(linkId)}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)]">Link #{lIdx + 1}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={link.enabled !== false}
                        onChange={(e) => {
                          const nextLinks = [...(navMenu.customLinks || [])];
                          nextLinks[lIdx] = { ...nextLinks[lIdx], enabled: e.target.checked };
                          setNavMenu({ ...navMenu, customLinks: nextLinks });
                        }}
                        className="accent-[#0082CA] rounded cursor-pointer"
                      />
                      Active
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const nextLinks = (navMenu.customLinks || []).filter((_, i) => i !== lIdx);
                        setNavMenu({ ...navMenu, customLinks: nextLinks });
                        announceRemoved(`Link #${lIdx + 1} removed — click Save Menu Sequence to apply`);
                      }}
                      className="text-[var(--text-faint)] hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={link[linkLabelKey] || ''}
                    onChange={(e) => {
                      const nextLinks = [...(navMenu.customLinks || [])];
                      nextLinks[lIdx] = { ...nextLinks[lIdx], [linkLabelKey]: e.target.value };
                      setNavMenu({ ...navMenu, customLinks: nextLinks });
                    }}
                    placeholder={`Label (${langLabel})`}
                    className="px-3 py-1.5 neu-flat rounded-lg text-xs bg-[var(--bg-card)] text-[var(--text-main)] outline-none"
                  />
                  <input
                    type="text"
                    value={link.href || ''}
                    onChange={(e) => {
                      const nextLinks = [...(navMenu.customLinks || [])];
                      nextLinks[lIdx] = { ...nextLinks[lIdx], href: e.target.value };
                      setNavMenu({ ...navMenu, customLinks: nextLinks });
                    }}
                    placeholder="/path (e.g. /bulk-enquiry)"
                    className="px-3 py-1.5 neu-flat rounded-lg text-xs bg-[var(--bg-card)] text-[var(--text-main)] outline-none"
                  />
                  <input
                    type="text"
                    value={link[linkBadgeKey] || ''}
                    onChange={(e) => {
                      const nextLinks = [...(navMenu.customLinks || [])];
                      nextLinks[lIdx] = { ...nextLinks[lIdx], [linkBadgeKey]: e.target.value };
                      setNavMenu({ ...navMenu, customLinks: nextLinks });
                    }}
                    placeholder={`Badge (${langLabel}) (e.g. Hot)`}
                    className="px-3 py-1.5 neu-flat rounded-lg text-xs bg-[var(--bg-card)] text-[var(--text-main)] outline-none"
                  />
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save Menu Sequence" isSaving={isSaving} />
    </div>
  );
}
