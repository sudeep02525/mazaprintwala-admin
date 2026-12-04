'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, UploadCloud } from 'lucide-react';
import axiosInstance from '../../../../services/axiosInstance.js';
import OptionsEditor from '../../../../components/OptionsEditor.jsx';
import PricingEditor from '../../../../components/PricingEditor.jsx';
import ArtworkRequirementsField, {
  DEFAULT_ARTWORK_REQUIREMENTS,
  normalizeArtworkRequirements,
} from '../../../../components/products/ArtworkRequirementsField.jsx';

export default function EditProduct() {
  const { id } = useParams();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Core product fields
  const [form, setForm] = useState({ name:'', slug:'', category:'', basePrice:'', mrp:'', shortDescription:'', description:'', isActive:true, isFeatured:false, metaTitle: '', metaDescription: '', keywords: '' });
  const [artworkRequirements, setArtworkRequirements] = useState(DEFAULT_ARTWORK_REQUIREMENTS);
  const [categories, setCategories] = useState([]);
  // Options + pricing
  const [attributes, setAttributes] = useState([]);         
  const [quantityTiers, setQuantityTiers] = useState([100,250,500,1000]);
  const [pricing, setPricing] = useState({ basePrice:'', quantityBreaks:[], attributeModifiers:[] });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [full, cats] = await Promise.all([
          axiosInstance.get(`/products/${id}/full`),
          axiosInstance.get('/categories'),
        ]);
        if (full.success) {
          const { product, schema, pricingRule } = full.data;
          setForm({ 
            name: product.name||'', 
            slug: product.slug||'', 
            category: product.category?._id||product.category||'', 
            basePrice: product.basePrice||'', 
            mrp: product.mrp||'', 
            shortDescription: product.shortDescription||'', 
            description: product.description||'', 
            isActive: product.isActive, 
            isFeatured: product.isFeatured,
            metaTitle: product.metaTitle || '',
            metaDescription: product.metaDescription || '',
            keywords: product.keywords ? (Array.isArray(product.keywords) ? product.keywords.join(', ') : product.keywords) : ''
          });
          setArtworkRequirements(normalizeArtworkRequirements(product.artworkRequirements));
          setAttributes(schema?.attributes || []);
          setQuantityTiers(schema?.quantityTiers || [100,250,500,1000]);
          setPricing({ basePrice: pricingRule?.basePrice ?? product.basePrice ?? '', quantityBreaks: pricingRule?.quantityBreaks || [], attributeModifiers: pricingRule?.attributeModifiers || [] });
        }
        if (cats.success) setCategories(cats.data.categories || cats.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoaded(true);
      }
    })();
  }, [id]);

  const save = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => fd.append(k, v));
      fd.append('artworkRequirements', JSON.stringify(artworkRequirements));
      if (imageFile) fd.append('images', imageFile);

      await axiosInstance.put(`/products/${id}`, fd, { headers: { 'Content-Type':'multipart/form-data' } });
      await axiosInstance.put(`/products/${id}/schema`, { attributes, quantityTiers });
      await axiosInstance.put(`/products/${id}/pricing`, pricing);
      router.push('/products');
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating product');
    } finally {
      setIsLoading(false);
    }
  };

  if (!loaded) return <div className="text-[var(--text-muted)] min-h-[50vh] flex items-center justify-center">Loading…</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 neu-flat rounded-xl  /80  text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-[var(--text-main)]">Edit Product</h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Modify catalogue details, options, and pricing.</p>
        </div>
      </div>
      
      <form onSubmit={save} className="neu-flat p-8 rounded-2xl  /80  space-y-8">
        {/* Core Details */}
        <div>
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">Core Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Product Name <span className="text-[var(--text-muted)]">*</span></label>
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Web Page Link <span className="text-[var(--text-muted)]">*</span></label>
              <input type="text" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} required className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium font-mono text-[var(--text-muted)]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Category <span className="text-[var(--text-muted)]">*</span></label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium">
                <option value="">Select a Category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Base Price (₹) <span className="text-[var(--text-muted)]">*</span></label>
              <input type="number" value={form.basePrice} onChange={e => setForm({...form, basePrice: Number(e.target.value)})} required min="0" step="0.01" className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none transition-all text-sm font-medium" />
            </div>
          </div>
        </div>

        {/* Descriptive Text */}
        <div className="pt-6  ">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">Descriptive Text</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Short Description</label>
              <input type="text" value={form.shortDescription} onChange={e => setForm({...form, shortDescription: e.target.value})} className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Full Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows="4" className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm font-medium" />
            </div>
          </div>
        </div>

        {/* Media & Print File Rules */}
        <div className="pt-6  ">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">Product Photo &amp; Print File Rules</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Product Photo</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl neu-flat   flex items-center justify-center text-[var(--text-faint)] shrink-0">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="w-full text-sm text-[var(--text-muted)] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:neu-flat file:text-[var(--text-main)] hover:file:neu-flat transition-colors" />
              </div>
            </div>
            <ArtworkRequirementsField
              value={artworkRequirements}
              onChange={setArtworkRequirements}
            />
          </div>
        </div>

        {/* Options & Configuration */}
        <div className="pt-6  ">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">Product Options</h3>
          <OptionsEditor attributes={attributes} setAttributes={setAttributes} />
          
          <div className="mt-6">
            <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Quantity Tiers (comma separated)</label>
            <input type="text" value={quantityTiers.join(', ')} onChange={e => setQuantityTiers(e.target.value.split(',').map(n => Number(n.trim())).filter(n => !isNaN(n)))} className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm" placeholder="100, 250, 500, 1000" />
          </div>
        </div>

        {/* Pricing */}
        <div className="pt-6  ">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">Quantity &amp; Option Pricing</h3>
          <PricingEditor pricing={pricing} setPricing={setPricing} />
        </div>

        {/* SEO (Search Engine Optimization) */}
        <div className="pt-6  ">
          <h3 className="text-[11px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest mb-4">SEO</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Meta Title</label>
              <input type="text" name="metaTitle" value={form.metaTitle} onChange={e => setForm({...form, metaTitle: e.target.value})} className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm" placeholder="Title for search engines" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Meta Description</label>
              <textarea name="metaDescription" value={form.metaDescription} onChange={e => setForm({...form, metaDescription: e.target.value})} rows="2" className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm" placeholder="Description for search engines" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Keywords</label>
              <input type="text" name="keywords" value={form.keywords} onChange={e => setForm({...form, keywords: e.target.value})} className="w-full px-4 py-2.5 neu-flat   rounded-xl focus:ring-2 focus:ring-[var(--border-strong)] focus:border-[var(--text-main)] outline-none text-sm" placeholder="Comma separated, e.g. business cards, cheap printing" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-6  ">
          <button type="button" onClick={() => router.back()} className="px-6 py-2.5   rounded-xl text-[var(--text-muted)] font-bold text-sm hover:neu-flat transition-colors">Cancel</button>
          <button type="submit" disabled={isLoading} className="flex items-center gap-2 px-6 py-2.5 neu-flat text-[var(--text-main)] rounded-xl font-bold text-sm hover:bg-[var(--border-strong)] transition-colors  disabled:opacity-70 neu-btn">
            <Save className="w-4 h-4" />
            {isLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
