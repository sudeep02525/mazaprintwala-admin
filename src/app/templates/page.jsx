'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Edit2, Trash2, Copy } from 'lucide-react';
import axiosInstance from '@/services/axiosInstance';
import { toast } from 'react-hot-toast';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [duplicatingId, setDuplicatingId] = useState(null);

  const fetchTemplates = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/templates');
      setTemplates(res.data?.data?.templates || res.data?.templates || []);
    } catch (error) {
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axiosInstance
      .get('/templates')
      .then((res) => {
        if (active) setTemplates(res.data?.data?.templates || res.data?.templates || []);
      })
      .catch(() => {
        if (active) toast.error('Failed to load templates');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDuplicate = async (template) => {
    if (!template?._id || duplicatingId) return;
    setDuplicatingId(template._id);
    try {
      const res = await axiosInstance.get(`/templates/${template._id}`);
      const src = res.data?.data?.template || res.data?.template || template;
      const productId = src.product?._id || src.product;
      if (!productId) {
        toast.error('Cannot duplicate: template has no product');
        return;
      }

      const copyPayload = {
        product: productId,
        name: `${src.name} (copy)`,
        thumbnail: src.thumbnail || '',
        previewFront: src.previewFront || '',
        previewBack: src.previewBack || '',
        editableFields: Array.isArray(src.editableFields)
          ? src.editableFields.map(({ _id, ...rest }) => rest)
          : [],
        canvasJson: src.canvasJson,
        canvasJsonBack: src.canvasJsonBack,
        colorVariants: Array.isArray(src.colorVariants)
          ? src.colorVariants.map(({ _id, ...rest }) => rest)
          : [],
        isActive: false,
        isDemoData: false,
      };

      await axiosInstance.post('/templates', copyPayload);
      toast.success('Template duplicated (starts inactive)');
      await fetchTemplates();
    } catch (error) {
      toast.error('Failed to duplicate template');
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    try {
      await axiosInstance.delete(`/templates/${id}`);
      toast.success('Template deleted');
      fetchTemplates();
    } catch (error) {
      toast.error('Failed to delete template');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Templates</h1>
          <p className="text-sm text-[var(--text-muted)]">Manage design templates for products.</p>
        </div>
        <Link href="/templates/add" className="bg-[#0082CA] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Template
        </Link>
      </div>

      <div className="bg-[var(--bg-card)] rounded-lg border border-[var(--border)] overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm text-[var(--text-muted)]">
          <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)] text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-4 border-b border-[var(--border)]">Name</th>
              <th className="px-6 py-4 border-b border-[var(--border)]">Product</th>
              <th className="px-6 py-4 border-b border-[var(--border)]">Status</th>
              <th className="px-6 py-4 border-b border-[var(--border)] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              <tr><td colSpan="4" className="text-center p-6 text-[var(--text-muted)]">Loading...</td></tr>
            ) : templates.length === 0 ? (
              <tr><td colSpan="4" className="text-center p-6 text-[var(--text-muted)]">No templates found</td></tr>
            ) : (
              templates.map(template => (
                <tr key={template._id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="px-6 py-4 font-medium text-[var(--text-main)]">{template.name}</td>
                  <td className="px-6 py-4">{template.product?.name || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${template.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {template.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(template)}
                        disabled={duplicatingId === template._id}
                        title="Duplicate template (creates inactive copy)"
                        aria-label={`Duplicate ${template.name}`}
                        className="text-[var(--text-muted)] hover:text-[#0082CA] disabled:opacity-40 cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <Link href={`/templates/edit/${template._id}`} title="Edit template" className="text-blue-500 hover:text-blue-700">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(template._id)} title="Delete template" className="text-red-500 hover:text-red-700 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
