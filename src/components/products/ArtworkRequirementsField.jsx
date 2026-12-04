'use client';

import React, { useState } from 'react';
import { Code2, Check } from 'lucide-react';
import { safeJsonParse } from '@/lib/devkit';

export const DEFAULT_ARTWORK_REQUIREMENTS = {
  allowedFormats: ['PDF', 'PNG', 'JPG'],
  minDpi: 300,
  requiresManualReview: true,
  safeZoneMm: 3,
  bleedMm: 3,
};

const FORMAT_CHOICES = ['PDF', 'PNG', 'JPG', 'AI', 'PSD', 'EPS', 'TIFF'];

export const normalizeArtworkRequirements = (raw) => {
  let obj = raw;
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = safeJsonParse(raw);
    obj = parsed.success ? parsed.data : {};
  }
  if (!obj || typeof obj !== 'object') obj = {};

  return {
    allowedFormats:
      Array.isArray(obj.allowedFormats) && obj.allowedFormats.length > 0
        ? obj.allowedFormats.map((f) => String(f).toUpperCase().trim()).filter(Boolean)
        : [...DEFAULT_ARTWORK_REQUIREMENTS.allowedFormats],
    minDpi: Number.isFinite(Number(obj.minDpi)) && Number(obj.minDpi) > 0 ? Number(obj.minDpi) : 300,
    requiresManualReview:
      obj.requiresManualReview !== undefined
        ? Boolean(obj.requiresManualReview)
        : DEFAULT_ARTWORK_REQUIREMENTS.requiresManualReview,
    safeZoneMm: Number.isFinite(Number(obj.safeZoneMm)) && Number(obj.safeZoneMm) >= 0 ? Number(obj.safeZoneMm) : 3,
    bleedMm: Number.isFinite(Number(obj.bleedMm)) && Number(obj.bleedMm) >= 0 ? Number(obj.bleedMm) : 3,
  };
};

export default function ArtworkRequirementsField({ value, onChange }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [jsonError, setJsonError] = useState('');
  const reqs = normalizeArtworkRequirements(value);
  const [rawText, setRawText] = useState(() => JSON.stringify(reqs, null, 2));

  const updateReqs = (patch) => {
    const next = { ...reqs, ...patch };
    setJsonError('');
    setRawText(JSON.stringify(next, null, 2));
    onChange(next);
  };

  const toggleFormat = (fmt) => {
    const exists = reqs.allowedFormats.includes(fmt);
    if (exists && reqs.allowedFormats.length === 1) return; // keep at least 1 allowed format
    const nextFormats = exists
      ? reqs.allowedFormats.filter((f) => f !== fmt)
      : [...reqs.allowedFormats, fmt];
    updateReqs({ allowedFormats: nextFormats });
  };

  const handleRawChange = (text) => {
    setRawText(text);
    const parsed = safeJsonParse(text);
    if (!parsed.success || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
      setJsonError('Invalid JSON syntax');
      return;
    }
    setJsonError('');
    onChange(normalizeArtworkRequirements(parsed.data));
  };

  const allFormatChoices = Array.from(new Set([...FORMAT_CHOICES, ...reqs.allowedFormats]));

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/50 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <label className="block text-sm font-bold text-[var(--text-main)]">
            Print File Rules
          </label>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Set print margins, sharpness, and file types accepted from customers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!showAdvanced) setRawText(JSON.stringify(reqs, null, 2));
            setShowAdvanced((prev) => !prev);
          }}
          className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{showAdvanced ? 'Hide Advanced JSON' : 'Advanced'}</span>
        </button>
      </div>

      {/* Numeric Rules Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-[var(--text-main)] mb-1">
            Bleed Margin (mm)
          </label>
          <input
            type="number"
            min="0"
            max="25"
            step="0.5"
            value={reqs.bleedMm}
            onChange={(e) => updateReqs({ bleedMm: Math.max(0, Number(e.target.value) || 0) })}
            className="w-full px-3 py-2 text-sm bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
          />
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Extra trim edge around design</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text-main)] mb-1">
            Safe Area (mm)
          </label>
          <input
            type="number"
            min="0"
            max="25"
            step="0.5"
            value={reqs.safeZoneMm}
            onChange={(e) => updateReqs({ safeZoneMm: Math.max(0, Number(e.target.value) || 0) })}
            className="w-full px-3 py-2 text-sm bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
          />
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Keep text inside this margin</p>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text-main)] mb-1">
            Minimum DPI
          </label>
          <input
            type="number"
            min="72"
            max="1200"
            step="10"
            value={reqs.minDpi}
            onChange={(e) => updateReqs({ minDpi: Math.max(72, Number(e.target.value) || 300) })}
            className="w-full px-3 py-2 text-sm bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
          />
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Recommended: 300 DPI for print</p>
        </div>
      </div>

      {/* Allowed File Types */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[var(--text-main)]">
          Allowed File Types
        </label>
        <div className="flex flex-wrap gap-2">
          {allFormatChoices.map((fmt) => {
            const active = reqs.allowedFormats.includes(fmt);
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => toggleFormat(fmt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'border-[#0082CA] bg-[#0082CA]/10 text-[#0082CA]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {active && <Check className="w-3 h-3" />}
                <span>{fmt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Review Toggle */}
      <label className="flex items-center gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={reqs.requiresManualReview}
          onChange={(e) => updateReqs({ requiresManualReview: e.target.checked })}
          className="w-4 h-4 accent-[#0082CA] rounded"
        />
        <span className="text-xs font-semibold text-[var(--text-main)]">
          Check customer print files before printing
        </span>
      </label>

      {/* Collapsed Advanced JSON Box */}
      {showAdvanced && (
        <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
          <label className="block text-[11px] font-semibold text-[var(--text-muted)]">
            Advanced JSON
          </label>
          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => handleRawChange(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg font-mono text-xs text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
          />
          {jsonError && <p className="text-[11px] text-rose-500 font-semibold">{jsonError}</p>}
        </div>
      )}
    </div>
  );
}
