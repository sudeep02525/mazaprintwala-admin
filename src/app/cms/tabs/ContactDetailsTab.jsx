'use client';

import React, { useState } from 'react';
import { Field, LocaleSelector, SaveButton } from './cmsShared.jsx';

export default function ContactDetailsTab({ contactInfo, setContactInfo, onSave, isSaving }) {
  const [contactLocale, setContactLocale] = useState('en');

  const suffix = contactLocale === 'hi' ? '_hi' : contactLocale === 'mr' ? '_mr' : '';
  const langLabel = contactLocale === 'hi' ? 'Hindi (हिंदी)' : contactLocale === 'mr' ? 'Marathi (मराठी)' : 'English';
  const cKey = (name) => `${name}${suffix}`;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">Store Contact Information</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Shared across Footer, Support Desk, Header mobile drawer, and customer notification receipts.
          </p>
        </div>
        <LocaleSelector current={contactLocale} onChange={setContactLocale} />
      </div>

      <div className="neu-flat rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label="Customer Support Helpline (Calling)"
            value={contactInfo.supportPhone}
            onChange={(v) => setContactInfo({ ...contactInfo, supportPhone: v })}
            placeholder="+91 7700054984"
          />
          <Field
            label="WhatsApp Assistance Number"
            value={contactInfo.whatsappNumber}
            onChange={(v) => setContactInfo({ ...contactInfo, whatsappNumber: v })}
            placeholder="+91 7700054984"
          />
          <Field
            label="Support Email"
            value={contactInfo.supportEmail}
            onChange={(v) => setContactInfo({ ...contactInfo, supportEmail: v })}
            placeholder="imagemazaprintwala@gmail.com"
          />
          <Field
            label={`Working Hours Notice (${langLabel})`}
            value={contactInfo[cKey('workingHours')] || ''}
            onChange={(v) => setContactInfo({ ...contactInfo, [cKey('workingHours')]: v })}
            placeholder="Mon - Sat: 10:00 AM - 7:00 PM"
          />
        </div>

        <Field
          label="GSTIN Number (for corporate billing)"
          value={contactInfo.gstin}
          onChange={(v) => setContactInfo({ ...contactInfo, gstin: v })}
          placeholder="27AAAAA0000A1Z5"
        />

        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] pt-4 border-t border-[var(--border)]">
          Physical Office & Dispatch Address ({langLabel})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label={`Address Line 1 (${langLabel})`}
            value={contactInfo[cKey('addressLine1')] || ''}
            onChange={(v) => setContactInfo({ ...contactInfo, [cKey('addressLine1')]: v })}
            placeholder="Shop/Unit No., Building Name"
          />
          <Field
            label={`Address Line 2 (${langLabel})`}
            value={contactInfo[cKey('addressLine2')] || ''}
            onChange={(v) => setContactInfo({ ...contactInfo, [cKey('addressLine2')]: v })}
            placeholder="Street, Landmark, Area"
          />
          <Field
            label={`City (${langLabel})`}
            value={contactInfo[cKey('city')] || ''}
            onChange={(v) => setContactInfo({ ...contactInfo, [cKey('city')]: v })}
            placeholder="Mumbai"
          />
          <div className="grid grid-cols-2 gap-2">
            <Field
              label={`State (${langLabel})`}
              value={contactInfo[cKey('state')] || ''}
              onChange={(v) => setContactInfo({ ...contactInfo, [cKey('state')]: v })}
              placeholder="Maharashtra"
            />
            <Field
              label="PIN Code"
              value={contactInfo.pincode}
              onChange={(v) => setContactInfo({ ...contactInfo, pincode: v })}
              placeholder="400001"
            />
          </div>
        </div>

        <div className="pt-2">
          <Field
            label={`Store / Dispatch Address Override (${langLabel})`}
            value={contactInfo[cKey('physicalAddress')] || ''}
            onChange={(v) => setContactInfo({ ...contactInfo, [cKey('physicalAddress')]: v })}
            placeholder="Complete postal address for footer and support desk..."
            help="Optional override: When filled, storefront uses this exact string directly for this language."
          />
        </div>
      </div>

      <SaveButton onClick={onSave} label="Save Contact Details" isSaving={isSaving} />
    </div>
  );
}
