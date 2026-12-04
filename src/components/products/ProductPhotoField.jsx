'use client';

import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Upload, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance.js';
import { getImageUrl } from '@/utils/getImageUrl.js';

export default function ProductPhotoField({ value = '', onChange }) {
  const [busyAction, setBusyAction] = useState(''); // '' | 'uploading' | 'deleting'
  const fileInputRef = useRef(null);

  const uploadToCloudinary = async (file) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('folder', 'maaza-printwala/products');
    const res = await axiosInstance.post('/upload/image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const uploadedUrl = res.data?.url || res.url || res.data?.data?.url;
    if (!uploadedUrl) {
      throw new Error('Upload succeeded without an image URL');
    }
    return uploadedUrl;
  };

  const deleteFromCloudinary = async (url) => {
    if (!url) return;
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
          console.warn('Old image delete warning:', cleanupErr?.message);
        }
      }
      toast.success(previousUrl ? 'Photo replaced' : 'Photo uploaded');
    } catch (err) {
      toast.error(err?.message || 'Failed to upload photo');
    } finally {
      setBusyAction('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeletePhoto = async () => {
    if (!value || busyAction) return;
    if (!window.confirm('Delete this photo from the product and Cloudinary?')) return;

    const targetUrl = value;
    setBusyAction('deleting');
    try {
      await deleteFromCloudinary(targetUrl);
      onChange('');
      toast.success('Photo deleted');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete photo');
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="w-28 h-28 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] flex items-center justify-center overflow-hidden shrink-0">
        {value ? (
          <img
            src={getImageUrl(value)}
            alt="Product photo"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-[var(--text-faint)] text-center px-2">
            <ImageIcon className="w-6 h-6" />
            <span className="text-[11px] font-medium">No photo</span>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-2.5">
        <div>
          <p className="text-sm font-bold text-[var(--text-main)]">Product photo</p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {value
              ? 'Replacing uploads the new picture and removes the old file from Cloudinary.'
              : 'Uploads directly to Cloudinary under maaza-printwala/products.'}
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFilePicked}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0082CA] hover:bg-[#0068A2] disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
          >
            {value ? <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'uploading' ? 'animate-spin' : ''}`} /> : <Upload className="w-3.5 h-3.5" />}
            <span>
              {busyAction === 'uploading'
                ? 'Uploading...'
                : value
                ? 'Replace photo'
                : 'Upload photo'}
            </span>
          </button>

          {value && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleDeletePhoto}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/15 disabled:opacity-50 text-rose-500 text-xs font-bold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{busyAction === 'deleting' ? 'Deleting...' : 'Delete photo'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
