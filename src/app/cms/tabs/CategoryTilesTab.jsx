'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Field, ImageField, LocaleSelector, SaveButton, useCmsListFeedback } from './cmsShared.jsx';

const buildAutoTileLink = (label, categories = []) => {
  const trimmed = (label || '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'new category') return '/products';
  const normalized = trimmed.toLowerCase();
  const matchedCat = categories.find((c) => {
    if (!c?.slug) return false;
    const slugMatch =
      c.slug.toLowerCase() === normalized ||
      c.slug.toLowerCase().replace(/-/g, ' ') === normalized;
    const nameMatch = [c.name, c.name_hi, c.name_mr].some(
      (n) => typeof n === 'string' && n.trim().toLowerCase() === normalized
    );
    return slugMatch || nameMatch;
  });
  if (matchedCat) return `/${matchedCat.slug}`;
  return `/products?search=${encodeURIComponent(normalized)}`;
};

export default function CategoryTilesTab({ categoryBlocks, setCategoryBlocks, allCategories = [], onSave, isSaving }) {
  const [categoriesLocale, setCategoriesLocale] = useState('en');
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const updateBlockTitle = (bi, title, field = 'title') => {
    const next = [...categoryBlocks];
    next[bi] = { ...next[bi], [field]: title };
    setCategoryBlocks(next);
  };
  const addBlock = () => {
    const nextIdx = categoryBlocks.length;
    setCategoryBlocks([...categoryBlocks, { title: 'New Category Block', tiles: [] }]);
    announceAdded(`cms-block-${nextIdx}`, `Block #${nextIdx + 1} added — add tiles and click Save`);
  };
  const removeBlock = (bi) => {
    setCategoryBlocks(categoryBlocks.filter((_, i) => i !== bi));
    announceRemoved(`Block #${bi + 1} removed — click Save Category Tiles to apply`);
  };
  const updateTile = (bi, ti, field, value) => {
    const next = [...categoryBlocks];
    const tiles = [...next[bi].tiles];
    const prevTile = tiles[ti];
    const nextTile = { ...prevTile, [field]: value };

    const isDefaultEnName =
      !prevTile?.name?.trim() || prevTile.name.trim().toLowerCase() === 'new category';
    if (field === 'name' || ((field === 'name_hi' || field === 'name_mr') && isDefaultEnName)) {
      const prevAutoLink = buildAutoTileLink(prevTile?.[field], allCategories);
      const currentLink = (prevTile?.link || '').trim();
      if (!currentLink || currentLink === '/products' || currentLink === prevAutoLink) {
        nextTile.link = buildAutoTileLink(value, allCategories);
      }
    }

    tiles[ti] = nextTile;
    next[bi] = { ...next[bi], tiles };
    setCategoryBlocks(next);
  };
  const addTile = (bi) => {
    const next = [...categoryBlocks];
    const existingTiles = next[bi].tiles || [];
    const nextTileIdx = existingTiles.length;
    next[bi] = {
      ...next[bi],
      tiles: [...existingTiles, { name: 'New Category', img: '', link: '/products', isActive: true }],
    };
    setCategoryBlocks(next);
    announceAdded(`cms-tile-${bi}-${nextTileIdx}`, `Tile #${nextTileIdx + 1} added — click Save Category Tiles to publish`);
  };
  const removeTile = (bi, ti) => {
    const next = [...categoryBlocks];
    next[bi] = { ...next[bi], tiles: (next[bi].tiles || []).filter((_, i) => i !== ti) };
    setCategoryBlocks(next);
    announceRemoved(`Tile #${ti + 1} removed — click Save Category Tiles to apply`);
  };

  const titleKey = categoriesLocale === 'hi' ? 'title_hi' : categoriesLocale === 'mr' ? 'title_mr' : 'title';
  const nameKey = categoriesLocale === 'hi' ? 'name_hi' : categoriesLocale === 'mr' ? 'name_mr' : 'name';
  const langLabel = categoriesLocale === 'hi' ? 'Hindi (हिंदी)' : categoriesLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Homepage Category Tiles</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Customize the 2-block square visual category tiles (Business Essentials, Custom Apparel, etc.) on the homepage.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LocaleSelector current={categoriesLocale} onChange={setCategoriesLocale} />
          <button
            type="button"
            onClick={addBlock}
            className="px-4 py-2 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Category Block
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {categoryBlocks.map((block, bi) => {
          const blockId = `cms-block-${bi}`;
          return (
          <div key={bi} id={blockId} className={`neu-flat rounded-2xl p-6 space-y-5 border border-[var(--border)] ${highlightClass(blockId)}`}>
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex-1 max-w-md">
                <Field
                  label={`Block ${bi + 1} Heading (${langLabel})`}
                  value={block[titleKey] || ''}
                  onChange={(v) => updateBlockTitle(bi, v, titleKey)}
                  placeholder="e.g. Business Essentials"
                />
              </div>
              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => addTile(bi)}
                  className="px-3 py-1.5 neu-flat text-xs font-bold text-[#0082CA] rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Tile
                </button>
                <button
                  type="button"
                  onClick={() => removeBlock(bi)}
                  className="p-1.5 text-[var(--text-faint)] hover:text-rose-600 rounded-lg cursor-pointer"
                  title="Delete Block"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(block.tiles || []).map((tile, ti) => {
                const tileId = `cms-tile-${bi}-${ti}`;
                return (
                <div key={ti} id={tileId} className={`neu-flat rounded-xl p-4 space-y-3 relative group ${highlightClass(tileId)}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)] uppercase">Tile #{ti + 1}</span>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold text-[var(--text-muted)] flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={tile.isActive !== false}
                          onChange={(e) => updateTile(bi, ti, 'isActive', e.target.checked)}
                          className="accent-[#0082CA] rounded"
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() => removeTile(bi, ti)}
                        className="text-[var(--text-faint)] hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <Field
                    label={`Tile Title / Label (${langLabel})`}
                    value={tile[nameKey] || ''}
                    onChange={(v) => updateTile(bi, ti, nameKey, v)}
                    placeholder="e.g. Visiting Cards"
                  />

                  <ImageField
                    label="Tile Image"
                    value={tile.img}
                    onChange={(v) => updateTile(bi, ti, 'img', v)}
                  />

                  <Field
                    label="Target URL"
                    value={tile.link}
                    onChange={(v) => updateTile(bi, ti, 'link', v)}
                    placeholder="/visiting-cards or /products?search=..."
                    help="Auto-updates from the tile name (/category or /products?search=...). Edit manually anytime."
                  />
                </div>
                );
              })}
            </div>
          </div>
          );
        })}
      </div>

      <SaveButton onClick={onSave} label="Save Category Tiles" isSaving={isSaving} />
    </div>
  );
}
