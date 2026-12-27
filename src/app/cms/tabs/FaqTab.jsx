'use client';

import React from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Field, LocaleSelector, SaveButton, TextAreaField, useCmsListFeedback } from './cmsShared.jsx';

export default function FaqTab({ faqs, setFaqs, faqLocale, setFaqLocale, onSave, isSaving }) {
  const { announceAdded, announceRemoved, highlightClass } = useCmsListFeedback();

  const updateFaq = (index, field, value) => {
    const next = [...faqs];
    next[index] = { ...next[index], [field]: value };
    setFaqs(next);
  };
  const addFaq = () => {
    const nextIdx = faqs.length;
    setFaqs([...faqs, { question: '', answer: '', isActive: true }]);
    announceAdded(`cms-faq-${nextIdx}`, `Question Q${nextIdx + 1} added — click Save FAQs to publish`);
  };
  const removeFaq = (index) => {
    setFaqs(faqs.filter((_, i) => i !== index));
    announceRemoved(`Question Q${index + 1} removed — click Save FAQs to apply`);
  };
  const moveFaq = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setFaqs(next);
  };

  const qKey = faqLocale === 'hi' ? 'question_hi' : faqLocale === 'mr' ? 'question_mr' : 'question';
  const aKey = faqLocale === 'hi' ? 'answer_hi' : faqLocale === 'mr' ? 'answer_mr' : 'answer';
  const langName = faqLocale === 'hi' ? 'Hindi (हिंदी)' : faqLocale === 'mr' ? 'Marathi (मराठी)' : 'English';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-main)]">FAQ Manager</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Manage the accordion questions on the homepage. Drag reorder, toggle active, or localize into Hindi and Marathi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LocaleSelector current={faqLocale} onChange={setFaqLocale} />
          <button
            type="button"
            onClick={addFaq}
            className="px-4 py-2 neu-flat text-[var(--text-main)] font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#0082CA]" /> Add Question
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => {
          const faqId = `cms-faq-${index}`;
          return (
          <div key={index} id={faqId} className={`neu-flat rounded-xl p-5 space-y-3 group ${highlightClass(faqId)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider">
                  Q{index + 1}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-[#0082CA]">
                  {langName}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveFaq(index, -1)}
                    className="p-1 text-[var(--text-faint)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === faqs.length - 1}
                    onClick={() => moveFaq(index, 1)}
                    className="p-1 text-[var(--text-faint)] hover:text-[var(--text-main)] disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(faq.isActive !== false)}
                    onChange={(e) => updateFaq(index, 'isActive', e.target.checked)}
                    className="accent-[#0082CA] rounded cursor-pointer"
                  />
                  Active
                </label>
                <button
                  type="button"
                  onClick={() => removeFaq(index)}
                  className="text-[var(--text-faint)] hover:text-rose-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Field
              label={`Question (${langName})`}
              value={faq[qKey] || ''}
              onChange={(v) => updateFaq(index, qKey, v)}
              placeholder={`Question in ${langName}...`}
            />

            <TextAreaField
              label={`Answer (${langName})`}
              value={faq[aKey] || ''}
              onChange={(v) => updateFaq(index, aKey, v)}
              placeholder={`Detailed answer in ${langName}...`}
              rows={3}
            />
          </div>
          );
        })}
      </div>

      <SaveButton onClick={onSave} label="Save FAQs" isSaving={isSaving} />
    </div>
  );
}
