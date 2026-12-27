'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ImageUploadField from '../../../components/common/ImageUploadField.jsx';

export function useCmsListFeedback() {
  const [highlightedId, setHighlightedId] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const announceAdded = (elementId, message) => {
    toast.success(message, { duration: 3000 });
    setHighlightedId(elementId);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHighlightedId(null), 2400);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(elementId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  };

  const announceRemoved = (message) => {
    toast.success(message, { duration: 3000 });
  };

  const highlightClass = (elementId) =>
    highlightedId === elementId ? 'ring-2 ring-[#0082CA] bg-[#0082CA]/5 transition-all' : '';

  return { announceAdded, announceRemoved, highlightClass };
}

export function getLocaleMeta(locale) {
  if (locale === 'hi') return { suffix: '_hi', label: 'Hindi (हिंदी)' };
  if (locale === 'mr') return { suffix: '_mr', label: 'Marathi (मराठी)' };
  return { suffix: '', label: 'English' };
}

export function LocaleSelector({ current, onChange }) {
  return (
    <div className="flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border)] shrink-0">
      {[
        { code: 'en', label: 'EN' },
        { code: 'hi', label: 'हिंदी' },
        { code: 'mr', label: 'मराठी' },
      ].map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => onChange(l.code)}
          className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
            current === l.code
              ? 'bg-[#0082CA] text-white shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder, type = 'text', help }) {
  return (
    <div>
      <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 neu-flat rounded-lg focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm text-[var(--text-main)] bg-[var(--bg-card)]"
      />
      {help && <p className="text-[11px] text-[var(--text-muted)] mt-1">{help}</p>}
    </div>
  );
}

export function TextAreaField({ label, value, onChange, placeholder, rows = 4, help }) {
  return (
    <div>
      <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">{label}</label>
      <textarea
        rows={rows}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 neu-flat rounded-lg focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm text-[var(--text-main)] bg-[var(--bg-card)]"
      />
      {help && <p className="text-[11px] text-[var(--text-muted)] mt-1">{help}</p>}
    </div>
  );
}

export function ImageField({ label, value, onChange, help, emptyLabel = 'No image' }) {
  return (
    <ImageUploadField
      label={label}
      value={value}
      onChange={onChange}
      help={help}
      emptyLabel={emptyLabel}
      folder="maaza-printwala/cms"
    />
  );
}

export function SaveButton({ onClick, label, isSaving = false }) {
  return (
    <div className="pt-6 flex justify-end">
      <button
        type="button"
        onClick={onClick}
        disabled={isSaving}
        className="px-6 py-2.5 neu-btn text-[var(--text-main)] font-bold text-sm rounded-xl transition-colors flex items-center gap-2 disabled:opacity-70 cursor-pointer shadow-sm"
      >
        <Save className="w-4 h-4 text-[#0082CA]" /> {isSaving ? 'Saving...' : label}
      </button>
    </div>
  );
}
