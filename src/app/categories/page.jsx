'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, Image as ImageIcon } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance.js';
import Link from 'next/link';
import { getImageUrl } from '@/utils/getImageUrl.js';
import { useAdminAuthStore } from '../../store/adminAuthStore.js';
import { canDeleteCatalog } from '../../utils/permissions.js';

export default function CategoriesPage() {
  const user = useAdminAuthStore((s) => s.user);
  const canDelete = canDeleteCatalog(user?.role);
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => axiosInstance.get('/categories')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['categories']);
      toast.success('Category deleted successfully');
    },
    onError: () => toast.error('Failed to delete category')
  });

  const categories = Array.isArray(data) ? data : (data?.data?.categories || data?.categories || []);
  const filteredCategories = categories.filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 neu-flat p-6 rounded-2xl   ">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-main)]">Categories &amp; SEO</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage product categories, subcategories, and category-level SEO.</p>
        </div>
        <Link href="/categories/add" className="px-5 py-2.5  text-[var(--text-main)] font-bold text-sm rounded-xl hover:bg-[var(--hover)] transition-colors flex items-center gap-2  neu-btn">
          <Plus className="w-4 h-4" /> Add Category
        </Link>
      </div>

      {/* Toolbar */}
      <div className="neu-flat p-4 rounded-xl    flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
          <input 
            type="text" 
            placeholder="Search categories..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="neu-flat rounded-2xl    overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="  neu-flat/50 text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Web Link</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Google Info</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-[var(--text-muted)] font-medium">Loading categories...</td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-[var(--text-muted)] font-medium">No categories found.</td>
                </tr>
              ) : (
                filteredCategories.map(cat => (
                  <tr key={cat._id || cat.slug} className="hover:neu-flat/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg neu-flat flex items-center justify-center   shrink-0">
                          {cat.image ? (
                            <img src={getImageUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-[var(--text-faint)]" />
                          )}
                        </div>
                        <span className="font-bold text-[var(--text-main)]">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[var(--text-muted)]">{cat.slug}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${cat.isActive !== false ? 'bg-emerald-500/10 text-[var(--accent-green)] border border-emerald-500/20' : 'neu-flat text-[var(--text-muted)]'}`}>
                        {cat.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[10px] font-bold uppercase ${cat.metaTitle ? 'text-emerald-500' : 'text-[var(--text-faint)]'}`}>
                          Google Title: {cat.metaTitle ? 'Set' : 'Not set'}
                        </span>
                        <span className={`text-[10px] font-bold uppercase ${cat.seoContent ? 'text-emerald-500' : 'text-[var(--text-faint)]'}`}>
                          Page Text: {cat.seoContent ? 'Set' : 'Not set'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/categories/edit/${cat.slug || cat._id}`} className="p-2 text-[var(--text-faint)] hover:text-[#0082CA] hover:bg-blue-500/10 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        {canDelete && (
                          <button onClick={() => handleDelete(cat._id || cat.slug)} className="p-2 text-[var(--text-faint)] hover:text-rose-600 hover:bg-red-500/10 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
