'use client';

import React from 'react';
import { Field, LocaleSelector, SaveButton, TextAreaField } from './cmsShared.jsx';

const POLICY_TABS = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'shipping', label: 'Shipping Policy' },
  { id: 'returns', label: 'Refund & Returns' },
];

export default function PoliciesTab({
  policies,
  setPolicies,
  activePolicyKey,
  setActivePolicyKey,
  policyLocale,
  setPolicyLocale,
  onSave,
  isSaving,
}) {
  const titleKey = policyLocale === 'hi' ? 'title_hi' : policyLocale === 'mr' ? 'title_mr' : 'title';
  const bodyKey = policyLocale === 'hi' ? 'body_hi' : policyLocale === 'mr' ? 'body_mr' : 'body';
  const langLabel = policyLocale === 'hi' ? 'Hindi (हिंदी)' : policyLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Legal &amp; Store Policies</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Update customer policy text without writing HTML or requiring a code deploy.
          </p>
        </div>
        <LocaleSelector current={policyLocale} onChange={setPolicyLocale} />
      </div>

      {/* Subtabs for the 4 policies */}
      <div className="flex gap-2 border-b border-[var(--border)] pb-2 overflow-x-auto">
        {POLICY_TABS.map((pol) => (
          <button
            key={pol.id}
            type="button"
            onClick={() => setActivePolicyKey(pol.id)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activePolicyKey === pol.id
                ? 'bg-[#0082CA] text-white shadow-xs'
                : 'neu-flat text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {pol.label}
          </button>
        ))}
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
          <span className="text-xs font-bold text-[var(--text-muted)]">
            Editing Language: <span className="text-[#0082CA] font-extrabold">{langLabel}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Page / Policy Title (${langLabel})`}
            value={policies[activePolicyKey]?.[titleKey] || ''}
            onChange={(v) =>
              setPolicies({
                ...policies,
                [activePolicyKey]: { ...policies[activePolicyKey], [titleKey]: v },
              })
            }
          />
          <Field
            label="Last Updated Notice"
            value={policies[activePolicyKey]?.lastUpdated}
            onChange={(v) =>
              setPolicies({
                ...policies,
                [activePolicyKey]: { ...policies[activePolicyKey], lastUpdated: v },
              })
            }
            placeholder="e.g. November 2026"
          />
        </div>

        <TextAreaField
          label={`Policy Document Body (${langLabel})`}
          value={policies[activePolicyKey]?.[bodyKey] || ''}
          onChange={(v) =>
            setPolicies({
              ...policies,
              [activePolicyKey]: { ...policies[activePolicyKey], [bodyKey]: v },
            })
          }
          rows={10}
          help={`Storefront displays this text when user selects ${langLabel}. If left blank, falls back to English.`}
        />
      </div>

      <SaveButton
        onClick={onSave}
        label={`Save ${policies[activePolicyKey]?.title || 'Policy'}`}
        isSaving={isSaving}
      />
    </div>
  );
}
