'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/services/axiosInstance.js';
import { slugify } from '@/lib/devkit';
import OptionsEditor from '@/components/OptionsEditor.jsx';
import PricingEditor from '@/components/PricingEditor.jsx';
import ProductPhotoField from './ProductPhotoField.jsx';

export default function ProductForm({ mode = 'create', productId = null }) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [categories, setCategories] = useState([]);
  const [loaded, setLoaded] = useState(!isEdit);
  const [isLoading, setIsLoading] = useState(false);
  const [showIndicNames, setShowIndicNames] = useState(false);
  const [showSeo, setShowSeo] = useState(false);

  const [form, setForm] = useState({
    name: '',
    name_hi: '',
    name_mr: '',
    slug: '',
    category: '',
    basePrice: '',
    shortDescription: '',
    description: '',
    isActive: true,
    isFeatured: false,
    metaTitle: '',
    metaDescription: '',
    keywords: '',
  });
  const [imageUrl, setImageUrl] = useState('');
  const [attributes, setAttributes] = useState([]);
  const [quantityTiers, setQuantityTiers] = useState([100, 250, 500, 1000]);
  const [pricing, setPricing] = useState({ quantityBreaks: [], attributeModifiers: [] });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const requests = [axiosInstance.get('/categories')];
        if (isEdit && productId) {
          requests.push(axiosInstance.get(`/products/${productId}/full`));
        }
        const [catsRes, fullRes] = await Promise.all(requests);
        if (!active) return;

        if (catsRes?.success) {
          setCategories(catsRes.data?.categories || catsRes.data || []);
        }

        if (isEdit && fullRes?.success) {
          const { product, schema, pricingRule } = fullRes.data;
          setForm({
            name: product.name || '',
            name_hi: product.name_hi || '',
            name_mr: product.name_mr || '',
            slug: product.slug || '',
            category: product.category?._id || product.category || '',
            basePrice: product.basePrice ?? '',
            shortDescription: product.shortDescription || '',
            description: product.description || '',
            isActive: product.isActive ?? true,
            isFeatured: product.isFeatured ?? false,
            metaTitle: product.metaTitle || '',
            metaDescription: product.metaDescription || '',
            keywords: product.keywords
              ? Array.isArray(product.keywords)
                ? product.keywords.join(', ')
                : product.keywords
              : '',
          });
          setImageUrl(Array.isArray(product.images) && product.images[0] ? product.images[0] : '');
          setAttributes(schema?.attributes || []);
          setQuantityTiers(schema?.quantityTiers || [100, 250, 500, 1000]);
          setPricing({
            quantityBreaks: pricingRule?.quantityBreaks || [],
            attributeModifiers: pricingRule?.attributeModifiers || [],
          });
        }
      } catch (err) {
        console.error(err);
        toast.error(isEdit ? 'Failed to load product' : 'Failed to load categories');
      } finally {
        if (active) setLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [isEdit, productId]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (!isEdit && name === 'name' && !prev.slug) {
        updated.slug = slugify(value);
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const numericBasePrice = Number(form.basePrice) || 0;
    const imagesPayload = imageUrl ? [imageUrl] : [];
    const pricingPayload = {
      basePrice: numericBasePrice,
      quantityBreaks: pricing.quantityBreaks || [],
      attributeModifiers: pricing.attributeModifiers || [],
    };

    try {
      if (isEdit && productId) {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.append('images', JSON.stringify(imagesPayload));

        await axiosInstance.put(`/products/${productId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await axiosInstance.put(`/products/${productId}/schema`, { attributes, quantityTiers });
        await axiosInstance.put(`/products/${productId}/pricing`, pricingPayload);
        toast.success('Product updated');
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.append('images', JSON.stringify(imagesPayload));
        fd.append('attributes', JSON.stringify(attributes));
        fd.append('quantityTiers', JSON.stringify(quantityTiers));
        fd.append('pricingRule', JSON.stringify(pricingPayload));

        const res = await axiosInstance.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (!res?.success) {
          throw new Error(res?.message || 'Failed to create product');
        }
        toast.success('Product created');
      }
      router.push('/products');
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Error saving product');
    } finally {
      setIsLoading(false);
    }
  };

  if (!loaded) {
    return (
      <div className="text-[var(--text-muted)] min-h-[50vh] flex items-center justify-center text-sm">
        Loading product...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 neu-flat rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-[var(--text-main)]">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {isEdit
              ? 'Update product details, photo, options, and pricing.'
              : 'Create a new product for your storefront catalogue.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="neu-flat p-6 sm:p-8 rounded-2xl space-y-8">
        {/* 1. Product details */}
        <div>
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">
            Product details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Product Name <span className="text-[var(--text-muted)]">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleFieldChange}
                required
                placeholder="e.g. Premium Business Cards"
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium neu-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Web Page Link <span className="text-[var(--text-muted)]">*</span>
              </label>
              <input
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleFieldChange}
                required
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium font-mono text-[var(--text-muted)] neu-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Category <span className="text-[var(--text-muted)]">*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleFieldChange}
                required
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium"
              >
                <option value="">Select a Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Base Price (₹) <span className="text-[var(--text-muted)]">*</span>
              </label>
              <input
                type="number"
                name="basePrice"
                value={form.basePrice}
                onChange={handleFieldChange}
                required
                min="0"
                step="0.01"
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium neu-input"
              />
            </div>
          </div>
        </div>

        {/* 2. Description */}
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">
            Description
          </h3>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Short Description
              </label>
              <input
                type="text"
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleFieldChange}
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium neu-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                Full Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleFieldChange}
                rows="4"
                className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium neu-input"
              />
            </div>
          </div>
        </div>

        {/* 3. Product photo */}
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">
            Product photo
          </h3>
          <ProductPhotoField value={imageUrl} onChange={setImageUrl} />
        </div>

        {/* 4. Options */}
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">
            Options
          </h3>
          <OptionsEditor attributes={attributes} setAttributes={setAttributes} />

          <div className="mt-6">
            <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
              Quantity Tiers (comma separated)
            </label>
            <input
              type="text"
              value={quantityTiers.join(', ')}
              onChange={(e) =>
                setQuantityTiers(
                  e.target.value
                    .split(',')
                    .map((n) => Number(n.trim()))
                    .filter((n) => !isNaN(n))
                )
              }
              className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm"
              placeholder="100, 250, 500, 1000"
            />
          </div>
        </div>

        {/* 5. Pricing */}
        <div className="pt-6 border-t border-[var(--border)]">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">
            Pricing
          </h3>
          <PricingEditor pricing={pricing} setPricing={setPricing} />
        </div>

        {/* 6. Hindi & Marathi name (optional - folded away by default) */}
        <div className="pt-6 border-t border-[var(--border)]">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4">
            <button
              type="button"
              onClick={() => setShowIndicNames((prev) => !prev)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-main)]">
                {showIndicNames ? (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                )}
                <span>Hindi &amp; Marathi name (optional)</span>
              </div>
              <span className="text-[11px] font-semibold text-[#0082CA] px-2.5 py-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
                {showIndicNames ? 'Hide' : 'Show'}
              </span>
            </button>

            {showIndicNames && (
              <div className="space-y-4 mt-4 pt-4 border-t border-[var(--border)]">
                <p className="text-xs text-[var(--text-muted)]">
                  Used only for search and search suggestions on the Hindi and Marathi storefront. Leave empty to use the English name everywhere.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                      Name in Hindi
                    </label>
                    <input
                      type="text"
                      name="name_hi"
                      value={form.name_hi}
                      onChange={handleFieldChange}
                      className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm neu-input"
                      placeholder="e.g. स्टैंडर्ड कार्ड"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                      Name in Marathi
                    </label>
                    <input
                      type="text"
                      name="name_mr"
                      value={form.name_mr}
                      onChange={handleFieldChange}
                      className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm neu-input"
                      placeholder="e.g. स्टँडर्ड कार्ड"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 7. SEO (optional - folded away by default) */}
        <div className="pt-6 border-t border-[var(--border)]">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4">
            <button
              type="button"
              onClick={() => setShowSeo((prev) => !prev)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-main)]">
                {showSeo ? (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                )}
                <span>SEO (optional)</span>
              </div>
              <span className="text-[11px] font-semibold text-[#0082CA] px-2.5 py-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
                {showSeo ? 'Hide' : 'Show'}
              </span>
            </button>

            {showSeo && (
              <div className="space-y-4 mt-4 pt-4 border-t border-[var(--border)]">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    name="metaTitle"
                    value={form.metaTitle}
                    onChange={handleFieldChange}
                    className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm neu-input"
                    placeholder="Title for search engines"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                    Meta Description
                  </label>
                  <textarea
                    name="metaDescription"
                    value={form.metaDescription}
                    onChange={handleFieldChange}
                    rows="2"
                    className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm neu-input"
                    placeholder="Description for search engines"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">
                    Keywords
                  </label>
                  <input
                    type="text"
                    name="keywords"
                    value={form.keywords}
                    onChange={handleFieldChange}
                    className="w-full px-4 py-2.5 neu-flat rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm neu-input"
                    placeholder="Comma separated, e.g. business cards, visiting cards"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-xl text-[var(--text-muted)] font-bold text-sm hover:neu-flat transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2.5 neu-flat text-[var(--text-main)] rounded-xl font-bold text-sm hover:bg-[var(--border-strong)] transition-colors disabled:opacity-70 neu-btn cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
