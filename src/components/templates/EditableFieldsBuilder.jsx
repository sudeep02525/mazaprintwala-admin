'use client';

import React, { useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Type,
  Image as ImageIcon,
  Palette,
  Sparkles,
  Upload,
  Check,
  Code2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance';
import { safeJsonParse, toSnakeCase } from '@/lib/devkit';
import { getImageUrl } from '@/utils/getImageUrl';

export const EDITABLE_FIELD_PRESETS = [
  { key: 'full_name', label: 'Full Name', type: 'TEXT', defaultValue: '', maxLength: 40 },
  { key: 'company_name', label: 'Company Name', type: 'TEXT', defaultValue: 'YOUR BRAND', maxLength: 50 },
  { key: 'tagline', label: 'Tagline / Role', type: 'TEXT', defaultValue: '', maxLength: 50 },
  { key: 'phone', label: 'Phone Number', type: 'TEXT', defaultValue: '+91 98765 43210', maxLength: 20 },
  { key: 'email', label: 'Email Address', type: 'TEXT', defaultValue: '', maxLength: 60 },
  { key: 'website', label: 'Website', type: 'TEXT', defaultValue: '', maxLength: 60 },
  { key: 'address', label: 'Address', type: 'TEXT', defaultValue: '', maxLength: 100 },
  { key: 'logo_image', label: 'Logo / Photo', type: 'IMAGE', defaultValue: '' },
  { key: 'accent_color', label: 'Accent Color', type: 'COLOR', defaultValue: '#0082CA' },
  { key: 'background_color', label: 'Background Color', type: 'COLOR', defaultValue: '#ffffff' },
];

const TYPE_OPTIONS = [
  { id: 'TEXT', label: 'Text', icon: Type },
  { id: 'IMAGE', label: 'Logo / Image', icon: ImageIcon },
  { id: 'COLOR', label: 'Color', icon: Palette },
];

const ensureUniqueKey = (rawKey, fields, excludeIndex = -1) => {
  const base = toSnakeCase(rawKey || '') || 'custom_field';
  const taken = new Set(
    fields
      .filter((_, idx) => idx !== excludeIndex)
      .map((f) => String(f.key || '').trim().toLowerCase())
      .filter(Boolean)
  );
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}_${counter}`)) counter += 1;
  return `${base}_${counter}`;
};

const extractCanvasFields = (canvasJsonInput) => {
  let parsed = canvasJsonInput;
  if (typeof canvasJsonInput === 'string') {
    const res = safeJsonParse(canvasJsonInput);
    if (!res.success) return [];
    parsed = res.data;
  }
  const objects = Array.isArray(parsed?.objects) ? parsed.objects : [];
  const detected = [];
  const seen = new Set();

  objects.forEach((obj) => {
    const rawId = typeof obj?.id === 'string' ? obj.id.trim() : '';
    if (!rawId) return;
    const key = toSnakeCase(rawId);
    if (!key || seen.has(key)) return;
    seen.add(key);

    const objType = String(obj.type || '').toLowerCase();
    const label = rawId
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    if (objType === 'textbox' || objType === 'text' || objType === 'i-text') {
      detected.push({
        key,
        label,
        type: 'TEXT',
        defaultValue: typeof obj.text === 'string' ? obj.text : '',
        maxLength: '',
      });
    } else if (objType === 'image') {
      detected.push({
        key,
        label,
        type: 'IMAGE',
        defaultValue: typeof obj.src === 'string' ? obj.src : '',
      });
    } else if (typeof obj.fill === 'string' && obj.fill.startsWith('#')) {
      detected.push({
        key,
        label,
        type: 'COLOR',
        defaultValue: obj.fill,
      });
    }
  });

  return detected;
};

function FieldImageUploader({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    fd.append('folder', 'maaza-printwala/templates');
    setUploading(true);
    try {
      const res = await axiosInstance.post('/upload/image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.url || res.url || res.data?.data?.url;
      if (url) {
        onChange(url);
        toast.success('Default image uploaded');
      }
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Optional default logo URL (or leave empty for customer upload)"
          className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleUpload}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-[#0082CA] hover:bg-[var(--hover)] flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
        </button>
      </div>
      {value && (
        <div className="flex items-center gap-2">
          <img
            src={getImageUrl(value)}
            alt="Default asset"
            className="w-8 h-8 rounded border border-[var(--border)] object-contain bg-[var(--bg-subtle)]"
          />
          <span className="text-[11px] text-[var(--text-muted)] truncate">{value}</span>
        </div>
      )}
    </div>
  );
}

export default function EditableFieldsBuilder({ fields = [], onChange, canvasJson }) {
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  const normalizedFields = Array.isArray(fields) ? fields : [];
  const activeKeys = new Set(normalizedFields.map((f) => String(f.key || '').trim().toLowerCase()));

  const togglePreset = (preset) => {
    const existingIndex = normalizedFields.findIndex(
      (f) => String(f.key || '').trim().toLowerCase() === preset.key
    );
    if (existingIndex >= 0) {
      onChange(normalizedFields.filter((_, idx) => idx !== existingIndex));
    } else {
      onChange([
        ...normalizedFields,
        {
          key: preset.key,
          label: preset.label,
          type: preset.type,
          defaultValue: preset.defaultValue || '',
          maxLength: preset.maxLength || '',
          _autoKey: false,
        },
      ]);
    }
  };

  const addCustomField = () => {
    const key = ensureUniqueKey('custom_field', normalizedFields);
    onChange([
      ...normalizedFields,
      {
        key,
        label: '',
        type: 'TEXT',
        defaultValue: '',
        maxLength: '',
        _autoKey: true,
      },
    ]);
  };

  const updateField = (index, patch) => {
    const next = [...normalizedFields];
    const current = { ...next[index], ...patch };

    if ('label' in patch && current._autoKey) {
      current.key = ensureUniqueKey(patch.label, next, index);
    }

    if ('type' in patch) {
      if (patch.type === 'COLOR' && !/^#[0-9a-fA-F]{6}$/.test(current.defaultValue || '')) {
        current.defaultValue = '#0082CA';
      } else if (patch.type !== 'TEXT') {
        current.maxLength = '';
      }
    }

    next[index] = current;
    onChange(next);
  };

  const removeField = (index) => {
    onChange(normalizedFields.filter((_, idx) => idx !== index));
  };

  const moveField = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= normalizedFields.length) return;
    const next = [...normalizedFields];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    onChange(next);
  };

  const handleDetectFromCanvas = () => {
    const detected = extractCanvasFields(canvasJson);
    if (detected.length === 0) {
      toast('No named canvas layers (id) found in Canvas JSON');
      return;
    }
    const existingKeys = new Set(normalizedFields.map((f) => String(f.key || '').toLowerCase()));
    const fresh = detected.filter((d) => !existingKeys.has(d.key.toLowerCase()));
    if (fresh.length === 0) {
      toast('All canvas fields are already added');
      return;
    }
    onChange([...normalizedFields, ...fresh]);
    toast.success(`Added ${fresh.length} field${fresh.length > 1 ? 's' : ''} from canvas`);
  };

  const hasCanvasJson = Boolean(
    typeof canvasJson === 'string' ? canvasJson.trim() : canvasJson?.objects?.length
  );

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/50 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            Customer Editable Fields
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Select what customers can customize in the Design Studio (Name, Phone, Logo, Color) — no JSON needed.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasCanvasJson && (
            <button
              type="button"
              onClick={handleDetectFromCanvas}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-xs font-semibold text-[#0082CA] hover:bg-[var(--hover)] flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Detect from Canvas</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowJsonPreview((prev) => !prev)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{showJsonPreview ? 'Hide JSON' : 'View JSON'}</span>
          </button>
        </div>
      </div>

      {/* Quick Toggle Presets */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Quick Select Presets (click to add / remove)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EDITABLE_FIELD_PRESETS.map((preset) => {
            const isSelected = activeKeys.has(preset.key);
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => togglePreset(preset)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'border-[#0082CA] bg-[#0082CA]/10 text-[#0082CA]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
                }`}
              >
                {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected / Configured Fields List */}
      <div className="space-y-2.5">
        {normalizedFields.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] p-5 text-center">
            <p className="text-xs font-semibold text-[var(--text-main)]">No editable fields selected yet</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Click any preset pill above (like Full Name, Phone Number, Logo, Accent Color) or add a custom field below.
            </p>
          </div>
        ) : (
          normalizedFields.map((field, index) => (
            <div
              key={`${field.key}-${index}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3.5 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-muted)] text-[11px] font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div className="inline-flex rounded-lg bg-[var(--bg-subtle)] p-0.5 border border-[var(--border)]">
                    {TYPE_OPTIONS.map((tOpt) => {
                      const Icon = tOpt.icon;
                      const isActiveType = (field.type || 'TEXT') === tOpt.id;
                      return (
                        <button
                          key={tOpt.id}
                          type="button"
                          onClick={() => updateField(index, { type: tOpt.id })}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                            isActiveType
                              ? 'bg-[#0082CA] text-white shadow-2xs'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{tOpt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveField(index, -1)}
                    title="Move up"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === normalizedFields.length - 1}
                    onClick={() => moveField(index, 1)}
                    title="Move down"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeField(index)}
                    title="Remove field"
                    className="p-1 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Field Label (shown to customer)
                  </label>
                  <input
                    type="text"
                    required
                    value={field.label || ''}
                    onChange={(e) => updateField(index, { label: e.target.value })}
                    placeholder="e.g. Company Name, Phone, Logo"
                    className="w-full px-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Canvas Key (matches studio layer ID)
                  </label>
                  <input
                    type="text"
                    required
                    value={field.key || ''}
                    onChange={(e) =>
                      updateField(index, {
                        key: e.target.value.replace(/\s+/g, '_').toLowerCase(),
                        _autoKey: false,
                      })
                    }
                    placeholder="company_name"
                    className="w-full px-3 py-1.5 text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
                  />
                </div>
              </div>

              {field.type === 'IMAGE' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Default Image / Logo (optional)
                  </label>
                  <FieldImageUploader
                    value={field.defaultValue || ''}
                    onChange={(val) => updateField(index, { defaultValue: val })}
                  />
                </div>
              ) : field.type === 'COLOR' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                    Default Color
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(field.defaultValue || '') ? field.defaultValue : '#0082CA'}
                      onChange={(e) => updateField(index, { defaultValue: e.target.value })}
                      className="w-9 h-8 rounded cursor-pointer border border-[var(--border)] bg-transparent p-0.5"
                    />
                    <input
                      type="text"
                      value={field.defaultValue || '#0082CA'}
                      onChange={(e) => updateField(index, { defaultValue: e.target.value })}
                      placeholder="#0082CA"
                      className="w-36 px-3 py-1.5 text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Default Placeholder Text
                    </label>
                    <input
                      type="text"
                      value={field.defaultValue || ''}
                      onChange={(e) => updateField(index, { defaultValue: e.target.value })}
                      placeholder="e.g. YOUR BRAND"
                      className="w-full px-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                      Max Characters
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={field.maxLength ?? ''}
                      onChange={(e) => updateField(index, { maxLength: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-1.5 text-xs bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={addCustomField}
        className="w-full py-2.5 rounded-xl border border-dashed border-[#0082CA]/50 text-[#0082CA] hover:bg-[#0082CA]/5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Add Custom Field</span>
      </button>

      {showJsonPreview && (
        <pre className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-muted)] overflow-x-auto max-h-48">
          {JSON.stringify(
            normalizedFields.map(({ _autoKey, ...rest }) => rest),
            null,
            2
          )}
        </pre>
      )}
    </div>
  );
}
