'use client';

import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Upload, RefreshCw, Trash2, Link2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance.js';
import { getImageUrl } from '@/utils/getImageUrl.js';

export default function ImageUploadField({
  label,
  value = '',
  onChange,
  folder = 'maaza-printwala/cms',
  emptyLabel = 'No image',
  placeholder = 'https://res.cloudinary.com/...',
  help = '',
  previewClassName = '',
  compact = false,
  confirmMessage = 'Delete this image? This removes it from here and from Cloudinary.',
}) {
  const [busyAction, setBusyAction] = useState(''); // '' | 'uploading' | 'deleting'
  const [showLinkInput, setShowLinkInput] = useState(false);
  const fileInputRef = useRef(null);

  const hasImage = Boolean(typeof value === 'string' && value.trim());

  const uploadToCloudinary = async (file) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('folder', folder);
    const res = await axiosInstance.post('/upload/image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const uploadedUrl = res.data?.url || res.url || res.data?.data?.url;
    if (!uploadedUrl) {
      throw new Error('Image upload did not return a URL');
    }
    return uploadedUrl;
  };

  const deleteFromCloudinary = async (url) => {
    if (!url || typeof url !== 'string' || !url.trim()) return;
    await axiosInstance.delete('/upload/image', {
      data: { url },
    });
  };

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previousUrl = value;
    setBusyAction('uploading');
    try {
      const nextUrl = await uploadToCloudinary(file);
      onChange(nextUrl);

      if (previousUrl && previousUrl !== nextUrl) {
        try {
          await deleteFromCloudinary(previousUrl);
        } catch (cleanupErr) {
          console.warn('Previous image cleanup warning:', cleanupErr?.message);
        }
      }

      toast.success(previousUrl ? 'Image replaced' : 'Image uploaded');
    } catch (err) {
      toast.error(err?.message || 'Failed to upload image');
    } finally {
      setBusyAction('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!hasImage || busyAction) return;
    if (!window.confirm(confirmMessage)) return;

    const targetUrl = value;
    setBusyAction('deleting');
    try {
      await deleteFromCloudinary(targetUrl);
      onChange('');
      toast.success('Image deleted');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete image');
    } finally {
      setBusyAction('');
    }
  };

  const resolvedPreviewSize =
    previewClassName || (compact ? 'w-14 h-14' : 'w-24 h-20');

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-bold text-[var(--text-main)]">
          {label}
        </label>
      )}

      <div
        className={`rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/40 ${
          compact ? 'p-2.5' : 'p-3.5'
        } flex flex-col sm:flex-row sm:items-center gap-3.5`}
      >
        {/* Thumbnail Preview or Empty Slot */}
        <div
          className={`${resolvedPreviewSize} rounded-lg border border-[var(--border)] bg-[var(--bg-card)] flex items-center justify-center overflow-hidden shrink-0`}
        >
          {hasImage ? (
            <img
              src={getImageUrl(value)}
              alt={label || 'Uploaded image'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-[var(--text-faint)] text-center px-1.5">
              <ImageIcon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
              {!compact && (
                <span className="text-[10px] font-medium leading-tight">
                  {emptyLabel}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex-1 min-w-0 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFilePicked}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {hasImage ? (
                <RefreshCw
                  className={`w-3.5 h-3.5 ${busyAction === 'uploading' ? 'animate-spin' : ''}`}
                />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {busyAction === 'uploading'
                  ? 'Uploading...'
                  : hasImage
                  ? 'Replace'
                  : 'Upload'}
              </span>
            </button>

            {hasImage && (
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/15 disabled:opacity-50 text-rose-500 text-xs font-bold cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{busyAction === 'deleting' ? 'Deleting...' : 'Delete'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowLinkInput((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[#0082CA] px-1.5 py-1 rounded cursor-pointer transition-colors"
            >
              <Link2 className="w-3 h-3" />
              <span>{showLinkInput ? 'Hide link' : 'Paste a link'}</span>
            </button>
          </div>

          {help && !showLinkInput && (
            <p className="text-[11px] text-[var(--text-muted)] leading-snug">{help}</p>
          )}

          {showLinkInput && (
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full px-3 py-1.5 text-xs bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[#0082CA]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
