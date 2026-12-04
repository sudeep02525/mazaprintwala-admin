'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance';
import { safeJsonParse, toSnakeCase } from '@/lib/devkit';
import { getImageUrl } from '@/utils/getImageUrl';
import EditableFieldsBuilder from './EditableFieldsBuilder';

function ImageUrlInput({ label, value, onChange, placeholder }) {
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
        toast.success(`${label} uploaded`);
      }
    } catch {
      toast.error(`Failed to upload ${label}`);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-[var(--text-main)] mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'https://res.cloudinary.com/... or click Upload'}
          className="flex-1 min-w-0 px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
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
          className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-xs font-bold text-[#0082CA] hover:bg-[var(--hover)] flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
        </button>
      </div>
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <img
            src={getImageUrl(value)}
            alt={label}
            className="w-12 h-9 object-cover rounded border border-[var(--border)] bg-[var(--bg-subtle)]"
          />
          <span className="text-[11px] text-[var(--text-muted)] truncate">{value}</span>
        </div>
      )}
    </div>
  );
}

const sanitizeEditableFields = (fields) => {
  if (!Array.isArray(fields)) return [];
  const usedKeys = new Set();
  const sanitized = [];

  fields.forEach((raw) => {
    const label = String(raw?.label || '').trim();
    const rawKey = String(raw?.key || '').trim() || toSnakeCase(label);
    if (!label && !rawKey) return;

    const finalLabel = label || rawKey.replace(/[_-]+/g, ' ');
    let key = toSnakeCase(rawKey) || 'field';
    if (usedKeys.has(key)) {
      let n = 2;
      while (usedKeys.has(`${key}_${n}`)) n += 1;
      key = `${key}_${n}`;
    }
    usedKeys.add(key);

    const type = ['TEXT', 'IMAGE', 'COLOR'].includes(raw?.type) ? raw.type : 'TEXT';
    const item = {
      key,
      label: finalLabel,
      type,
      defaultValue: raw?.defaultValue !== undefined && raw?.defaultValue !== null ? String(raw.defaultValue) : '',
    };

    if (type === 'TEXT') {
      const parsedMax = Number(raw?.maxLength);
      if (Number.isFinite(parsedMax) && parsedMax > 0) {
        item.maxLength = Math.floor(parsedMax);
      }
    }

    sanitized.push(item);
  });

  return sanitized;
};

export default function TemplateForm({ mode = 'create', templateId = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    product: '',
    thumbnail: '',
    previewFront: '',
    previewBack: '',
    canvasJson: '',
    editableFields: [],
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(isEdit);
  const [showCanvasImport, setShowCanvasImport] = useState(false);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const requests = [axiosInstance.get('/products?limit=100')];
        if (isEdit && templateId) {
          requests.push(axiosInstance.get(`/templates/${templateId}`));
        }
        const [prodRes, tempRes] = await Promise.all(requests);
        if (!active) return;

        setProducts(prodRes.data?.data?.products || prodRes.data?.products || []);

        if (isEdit && tempRes) {
          const template = tempRes.data?.data?.template || tempRes.data?.template;
          if (template) {
            setFormData({
              name: template.name || '',
              product: template.product?._id || template.product || '',
              thumbnail: template.thumbnail || '',
              previewFront: template.previewFront || '',
              previewBack: template.previewBack || '',
              canvasJson: template.canvasJson ? JSON.stringify(template.canvasJson, null, 2) : '',
              editableFields: Array.isArray(template.editableFields)
                ? template.editableFields.map((f) => ({
                    key: f.key || '',
                    label: f.label || '',
                    type: f.type || 'TEXT',
                    defaultValue: f.defaultValue || '',
                    maxLength: f.maxLength ?? '',
                    _autoKey: false,
                  }))
                : [],
              isActive: template.isActive ?? true,
            });
          }
        }
      } catch {
        toast.error(isEdit ? 'Failed to load template data' : 'Failed to load products');
      } finally {
        if (active) setInitialLoad(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [isEdit, templateId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let parsedCanvas = undefined;
      if (formData.canvasJson?.trim()) {
        const parseResult = safeJsonParse(formData.canvasJson);
        if (!parseResult.success) {
          toast.error('Invalid Canvas JSON syntax');
          setLoading(false);
          return;
        }
        parsedCanvas = parseResult.data;
      }

      const payload = {
        name: formData.name.trim(),
        product: formData.product,
        thumbnail: formData.thumbnail.trim(),
        previewFront: formData.previewFront.trim(),
        previewBack: formData.previewBack.trim(),
        canvasJson: parsedCanvas,
        editableFields: sanitizeEditableFields(formData.editableFields),
        isActive: formData.isActive,
      };

      if (isEdit && templateId) {
        await axiosInstance.put(`/templates/${templateId}`, payload);
        toast.success('Template updated successfully');
      } else {
        await axiosInstance.post('/templates', payload);
        toast.success('Template created successfully');
      }
      router.push('/templates');
    } catch {
      toast.error(isEdit ? 'Failed to update template' : 'Failed to create template');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoad) {
    return <div className="p-8 text-sm text-[var(--text-muted)]">Loading template...</div>;
  }

  return (
    <div className="p-4 sm:p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[var(--text-main)] mb-6">
        {isEdit ? 'Edit Template' : 'Add New Template'}
      </h1>
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--bg-card)] p-5 sm:p-6 rounded-xl border border-[var(--border)] shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[var(--text-main)] mb-1">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Black Gold Corporate"
              className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[var(--text-main)] mb-1">Product</label>
            <select
              required
              value={formData.product}
              onChange={(e) => setFormData({ ...formData, product: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-main)] focus:outline-none focus:border-[#0082CA] focus:bg-[var(--bg-card)]"
            >
              <option value="">Select a product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ImageUrlInput
          label="Thumbnail URL"
          value={formData.thumbnail}
          onChange={(val) => setFormData({ ...formData, thumbnail: val })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUrlInput
            label="Preview Front URL"
            value={formData.previewFront}
            onChange={(val) => setFormData({ ...formData, previewFront: val })}
          />
          <ImageUrlInput
            label="Preview Back URL"
            value={formData.previewBack}
            onChange={(val) => setFormData({ ...formData, previewBack: val })}
          />
        </div>

        {/* Visual Editable Fields Builder */}
        <EditableFieldsBuilder
          fields={formData.editableFields}
          onChange={(nextFields) => setFormData({ ...formData, editableFields: nextFields })}
          canvasJson={formData.canvasJson}
        />

        {/* Collapsed Canvas JSON Import Box */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
          <button
            type="button"
            onClick={() => setShowCanvasImport((prev) => !prev)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <div className="text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5">
                {showCanvasImport ? <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />}
                <span>Import a design from elsewhere</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 pl-5.5">
                Optional — create templates visually in the Design Studio using &ldquo;Save as template&rdquo;. Expand only to paste a pre-built Fabric design file.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#0082CA] px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] shrink-0">
              {showCanvasImport ? 'Hide' : 'Show'}
            </span>
          </button>

          {showCanvasImport && (
            <textarea
              rows={5}
              value={formData.canvasJson}
              onChange={(e) => setFormData({ ...formData, canvasJson: e.target.value })}
              placeholder='{"version": "7.4.0", "width": 600, "height": 350, "objects": [...]}'
              className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg font-mono text-xs text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="w-4 h-4 accent-[#0082CA]"
          />
          <label htmlFor="isActive" className="text-sm font-semibold text-[var(--text-main)] cursor-pointer">
            Active (visible on website gallery)
          </label>
        </div>

        <div className="pt-3 flex gap-3 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-[var(--border-strong)] rounded-lg text-sm text-[var(--text-muted)] font-medium hover:bg-[var(--hover)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-[#0082CA] hover:bg-[#0068A2] text-white rounded-lg text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Template'}
          </button>
        </div>
      </form>
    </div>
  );
}
