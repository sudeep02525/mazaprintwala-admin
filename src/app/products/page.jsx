'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance.js';
import { getImageUrl } from '@/utils/getImageUrl.js';
import { useAdminAuthStore } from '../../store/adminAuthStore.js';
import { canDeleteCatalog } from '../../utils/permissions.js';

export default function AdminProducts() {
  const user = useAdminAuthStore((s) => s.user);
  const canDelete = canDeleteCatalog(user?.role);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    try {
      // In the admin app, axiosInstance is probably configured with base URL
      const response = await axiosInstance.get('/products');
      if (response.success) {
        setProducts(response.data.products);
      } else {
        setError(response.message || 'Failed to fetch products');
      }
    } catch (err) {
      setError('An error occurred while fetching products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const response = await axiosInstance.delete(`/products/${id}`);
      if (response.success) {
        toast.success('Product deleted successfully');
        fetchProducts(); // Refresh list
      } else {
        toast.error(response.message || 'Failed to delete');
      }
    } catch (err) {
      toast.error('Error deleting product');
    }
  };

  if (isLoading) return <div className="text-[var(--text-muted)]">Loading products...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 neu-flat p-6 rounded-2xl  /80 ">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-main)]">Products Catalogue</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 font-normal">Manage all your print products, pricing, and active status.</p>
        </div>
        <Link 
          href="/products/add" 
          className="flex items-center gap-2 neu-flat text-[var(--text-main)] px-5 py-2.5 rounded-xl text-sm font-bold  hover:bg-[var(--border-strong)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      <div className="neu-flat rounded-2xl  /80  overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="neu-flat text-[var(--text-muted)] text-[11px] uppercase font-extrabold tracking-wider  ">
                <th className="py-4 px-6">Image</th>
                <th className="py-4 px-6">Product Info</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Base Price (₹)</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-sm">
              {products.map((product) => (
                <tr key={product._id} className="hover:neu-flat/75 transition-colors">
                  <td className="py-4 px-6">
                    {product.images && product.images[0] ? (
                      <img 
                        src={getImageUrl(product.images[0])} 
                        alt={product.name} 
                        className="w-12 h-12 object-cover rounded-xl  "
                        onError={(e) => { e.target.src = '/placeholder.png' }}
                      />
                    ) : (
                      <div className="w-12 h-12 neu-flat rounded-xl flex items-center justify-center text-[var(--text-faint)]  ">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <p className="font-bold text-[var(--text-main)]">{product.name}</p>
                    <p className="text-xs text-[var(--text-muted)] font-normal truncate max-w-[200px]">{product.slug}</p>
                  </td>
                  <td className="py-4 px-6 text-[var(--text-main)] font-medium">{product.category?.name || '-'}</td>
                  <td className="py-4 px-6 font-black text-[var(--text-main)]">₹{product.basePrice}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${product.isActive ? 'neu-flat text-[var(--text-main)]  ' : 'neu-flat text-[var(--text-muted)]  '}`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                    <Link href={`/products/edit/${product._id}`} className="inline-flex items-center justify-center p-2 text-[var(--text-muted)] hover:neu-flat rounded-lg transition-colors  border-transparent hover:">
                      <Edit className="w-4 h-4" />
                    </Link>
                    {canDelete && (
                      <button onClick={() => handleDelete(product._id)} className="inline-flex items-center justify-center p-2 text-[var(--text-muted)] hover:neu-flat rounded-lg transition-colors  border-transparent hover:">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-[var(--text-muted)]">No products found in the catalogue.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
