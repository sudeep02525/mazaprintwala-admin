'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../services/axiosInstance.js';
import {
  normalizeHeroSlides, DEFAULT_FOOTER, DEFAULT_OFFER_STRIP, DEFAULT_TRUST_ITEMS,
  DEFAULT_FAQS, DEFAULT_CONTACT, DEFAULT_POLICIES, DEFAULT_CATEGORY_BLOCKS,
  DEFAULT_HOME_HEADINGS, DEFAULT_PAYMENTS, DEFAULT_ABOUT_PAGE, DEFAULT_BULK_ENQUIRY,
  DEFAULT_PAGE_META, DEFAULT_NAVIGATION_MENU,
} from './cmsDefaults.js';
import HeroSliderTab from './tabs/HeroSliderTab.jsx';
import PromotionalBannersTab from './tabs/PromotionalBannersTab.jsx';
import AnnouncementTab from './tabs/AnnouncementTab.jsx';
import CategoryTilesTab from './tabs/CategoryTilesTab.jsx';
import SectionHeadingsTab from './tabs/SectionHeadingsTab.jsx';
import TrustStripTab from './tabs/TrustStripTab.jsx';
import FaqTab from './tabs/FaqTab.jsx';
import ContactDetailsTab from './tabs/ContactDetailsTab.jsx';
import FooterPaymentsTab from './tabs/FooterPaymentsTab.jsx';
import PoliciesTab from './tabs/PoliciesTab.jsx';
import AboutTab from './tabs/AboutTab.jsx';
import BulkEnquiryTab from './tabs/BulkEnquiryTab.jsx';
import SeoTab from './tabs/SeoTab.jsx';
import MenuTab from './tabs/MenuTab.jsx';

const CMS_TABS = [
  ['hero', 'Hero Slider'], ['banners', 'Promotional Banners'], ['offer', 'Announcement Strip'],
  ['categories', 'Category Tiles'], ['headings', 'Section Headings'], ['trust', 'Trust Strip'],
  ['faq', 'FAQ Manager'], ['contact', 'Contact Details'], ['footer', 'Footer & Payments'],
  ['policies', 'Policies & Legal'], ['about', 'About Us Page'], ['bulk_enquiry', 'Bulk Enquiry'],
  ['seo', 'Page SEO & Meta'], ['menu', 'Navigation Menu'],
];

const POLICY_META = {
  privacy: { key: 'policy_privacy', title: 'Privacy & Cookie Policy' },
  terms: { key: 'policy_terms', title: 'Terms of Service' },
  shipping: { key: 'policy_shipping', title: 'Shipping & Delivery Policy' },
  returns: { key: 'policy_returns', title: 'Return & Cancellation Policy' },
};

export default function CMSPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('hero');
  const [heroSlides, setHeroSlides] = useState(() => normalizeHeroSlides([]));
  const [banners, setBanners] = useState([]);
  const [categoryBlocks, setCategoryBlocks] = useState(DEFAULT_CATEGORY_BLOCKS);
  const [homeHeadings, setHomeHeadings] = useState(DEFAULT_HOME_HEADINGS);
  const [offerStrip, setOfferStrip] = useState(DEFAULT_OFFER_STRIP);
  const [trustItems, setTrustItems] = useState(DEFAULT_TRUST_ITEMS);
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [contactInfo, setContactInfo] = useState(DEFAULT_CONTACT);
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [payments, setPayments] = useState(DEFAULT_PAYMENTS);
  const [policies, setPolicies] = useState(DEFAULT_POLICIES);
  const [activePolicyKey, setActivePolicyKey] = useState('privacy');
  const [aboutPage, setAboutPage] = useState(DEFAULT_ABOUT_PAGE);
  const [bulkEnquiry, setBulkEnquiry] = useState(DEFAULT_BULK_ENQUIRY);
  const [pageMeta, setPageMeta] = useState(DEFAULT_PAGE_META);
  const [activeMetaPage, setActiveMetaPage] = useState('home');
  const [navMenu, setNavMenu] = useState(DEFAULT_NAVIGATION_MENU);
  const [faqLocale, setFaqLocale] = useState('en');
  const [policyLocale, setPolicyLocale] = useState('en');

  const { data, isLoading: isFetching, isError: cmsLoadFailed, refetch: refetchCms } = useQuery({
    queryKey: ['cms-homepage'],
    queryFn: () => axiosInstance.get('/cms/homepage?all=true'),
  });
  const { data: catData } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => axiosInstance.get('/categories'),
  });
  const allCategories = Array.isArray(catData?.data)
    ? catData.data : catData?.data?.categories || catData?.data?.data || [];

  useEffect(() => {
    const content = Array.isArray(data?.data?.content) ? data.data.content : [];
    const byKey = (k) => content.find((c) => c.key === k);
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setHeroSlides(normalizeHeroSlides(byKey('homepage_hero')?.content?.slides));
      if (byKey('homepage_banners')?.content?.banners?.length) setBanners(byKey('homepage_banners').content.banners);
      if (byKey('homepage_categories')?.content?.blocks?.length) setCategoryBlocks(byKey('homepage_categories').content.blocks);
      if (byKey('homepage_headings')?.content) setHomeHeadings({ ...DEFAULT_HOME_HEADINGS, ...byKey('homepage_headings').content });
      const offer = byKey('offer_strip');
      if (offer?.content) setOfferStrip({ ...DEFAULT_OFFER_STRIP, ...offer.content, isActive: offer.isActive ?? offer.content.isActive });
      if (byKey('homepage_trust')?.content?.items?.length) setTrustItems(byKey('homepage_trust').content.items);
      if (byKey('homepage_faq')?.content?.items?.length) setFaqs(byKey('homepage_faq').content.items);
      if (byKey('contact_info')?.content) setContactInfo({ ...DEFAULT_CONTACT, ...byKey('contact_info').content });
      if (byKey('footer_links')?.content) setFooter({ ...DEFAULT_FOOTER, ...byKey('footer_links').content });
      if (byKey('payment_strip')?.content) setPayments({ ...DEFAULT_PAYMENTS, ...byKey('payment_strip').content });
      setPolicies((prev) => ({
        privacy: byKey('policy_privacy')?.content ? { ...prev.privacy, ...byKey('policy_privacy').content } : prev.privacy,
        terms: byKey('policy_terms')?.content ? { ...prev.terms, ...byKey('policy_terms').content } : prev.terms,
        shipping: byKey('policy_shipping')?.content ? { ...prev.shipping, ...byKey('policy_shipping').content } : prev.shipping,
        returns: byKey('policy_returns')?.content ? { ...prev.returns, ...byKey('policy_returns').content } : prev.returns,
      }));
      if (byKey('about_page')?.content) setAboutPage((prev) => ({ ...prev, ...byKey('about_page').content }));
      if (byKey('bulk_enquiry')?.content) setBulkEnquiry((prev) => ({ ...prev, ...byKey('bulk_enquiry').content }));
      if (byKey('page_meta')?.content) setPageMeta((prev) => ({ ...prev, ...byKey('page_meta').content }));
      if (byKey('navigation_menu')?.content) setNavMenu((prev) => ({ ...prev, ...byKey('navigation_menu').content }));
    });
    return () => { active = false; };
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (payload) => {
      if (cmsLoadFailed) throw new Error('CMS content did not load. Reload before saving, or you would publish placeholder text.');
      return axiosInstance.put('/cms/homepage', payload);
    },
    onSuccess: (_res, payload) => {
      queryClient.invalidateQueries({ queryKey: ['cms-homepage'] });
      toast.success(`${payload.title || 'CMS Content'} saved successfully!`);
    },
    onError: (err) => toast.error(err?.message || 'Failed to save CMS content'),
  });

  const saveSection = (key, section, title, content, sortOrder, isActive = true) =>
    saveMutation.mutate({ key, section, title, content, isActive, sortOrder });

  const updateSlide = (index, field, value) => {
    const next = normalizeHeroSlides(heroSlides);
    next[index] = { ...next[index], [field]: value };
    setHeroSlides(next);
  };

  const isSaving = saveMutation.isPending;
  const tabClass = (tab) =>
    `w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-between cursor-pointer ${
      activeTab === tab ? 'neu-flat text-[#0082CA] font-extrabold' : 'text-[var(--text-muted)] hover:neu-flat/50 border-transparent'
    }`;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-xl font-bold text-[var(--text-main)] tracking-tight">Content Management (CMS)</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Control live storefront text, promotional marketing cards, trust badges, FAQs, and policies without code deploys.
        </p>
      </div>
      <div className="neu-flat rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[650px]">
        <div className="w-full md:w-64 neu-flat p-4 space-y-1.5 shrink-0 border-r border-[var(--border)]">
          {CMS_TABS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setActiveTab(id)} className={tabClass(id)}>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {isFetching ? (
            <div className="flex items-center justify-center h-full text-[var(--text-muted)]">Loading CMS Data...</div>
          ) : cmsLoadFailed ? (
            <div className="max-w-md mx-auto mt-16 text-center space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-8">
              <p className="text-sm font-bold text-[var(--text-main)]">Could not load the CMS content</p>
              <p className="text-xs text-[var(--text-muted)]">
                The editor is hidden because it would show placeholder text, and saving it would publish that over your live site.
              </p>
              <button type="button" onClick={() => refetchCms()} className="px-5 py-2.5 rounded-lg bg-[#0082CA] text-white text-xs font-bold">
                Try again
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'hero' && <HeroSliderTab heroSlides={heroSlides} setHeroSlides={setHeroSlides} updateSlide={updateSlide} isSaving={isSaving} onSave={() => saveSection('homepage_hero', 'HERO', 'Hero Slider', { slides: normalizeHeroSlides(heroSlides) }, 1)} />}
              {activeTab === 'banners' && <PromotionalBannersTab banners={banners} setBanners={setBanners} isSaving={isSaving} onSave={() => saveSection('homepage_banners', 'BANNERS', 'Promotional Banners', { banners }, 2)} />}
              {activeTab === 'offer' && <AnnouncementTab offerStrip={offerStrip} setOfferStrip={setOfferStrip} isSaving={isSaving} onSave={() => saveSection('offer_strip', 'BANNERS', 'Announcement / Offer Strip', offerStrip, 0, Boolean(offerStrip.isActive))} />}
              {activeTab === 'categories' && <CategoryTilesTab categoryBlocks={categoryBlocks} setCategoryBlocks={setCategoryBlocks} allCategories={allCategories} isSaving={isSaving} onSave={() => saveSection('homepage_categories', 'BANNERS', 'Category Tiles', { blocks: categoryBlocks }, 3)} />}
              {activeTab === 'headings' && <SectionHeadingsTab homeHeadings={homeHeadings} setHomeHeadings={setHomeHeadings} isSaving={isSaving} onSave={() => saveSection('homepage_headings', 'HERO', 'Home Section Headings', homeHeadings, 4)} />}
              {activeTab === 'trust' && <TrustStripTab trustItems={trustItems} setTrustItems={setTrustItems} isSaving={isSaving} onSave={() => saveSection('homepage_trust', 'HERO', 'Homepage Trust Strip', { items: trustItems }, 5)} />}
              {activeTab === 'faq' && <FaqTab faqs={faqs} setFaqs={setFaqs} faqLocale={faqLocale} setFaqLocale={setFaqLocale} isSaving={isSaving} onSave={() => saveSection('homepage_faq', 'FAQ', 'Frequently Asked Questions', { items: faqs }, 6)} />}
              {activeTab === 'contact' && <ContactDetailsTab contactInfo={contactInfo} setContactInfo={setContactInfo} isSaving={isSaving} onSave={() => saveSection('contact_info', 'CONTACT_INFO', 'Store Contact Information', contactInfo, 7)} />}
              {activeTab === 'footer' && <FooterPaymentsTab footer={footer} setFooter={setFooter} payments={payments} setPayments={setPayments} isSaving={isSaving} onSave={() => { saveSection('footer_links', 'FOOTER', 'Footer Links', footer, 8); saveSection('payment_strip', 'FOOTER', 'Payment Strip Badges', payments, 9); }} />}
              {activeTab === 'policies' && <PoliciesTab policies={policies} setPolicies={setPolicies} activePolicyKey={activePolicyKey} setActivePolicyKey={setActivePolicyKey} policyLocale={policyLocale} setPolicyLocale={setPolicyLocale} isSaving={isSaving} onSave={() => saveSection(POLICY_META[activePolicyKey].key, 'POLICY', POLICY_META[activePolicyKey].title, policies[activePolicyKey], 10)} />}
              {activeTab === 'about' && <AboutTab aboutPage={aboutPage} setAboutPage={setAboutPage} isSaving={isSaving} onSave={() => saveSection('about_page', 'ABOUT', 'About Us Page Content', aboutPage, 11)} />}
              {activeTab === 'bulk_enquiry' && <BulkEnquiryTab bulkEnquiry={bulkEnquiry} setBulkEnquiry={setBulkEnquiry} isSaving={isSaving} onSave={() => saveSection('bulk_enquiry', 'BULK_ENQUIRY', 'Bulk Enquiry Page Copy', bulkEnquiry, 12)} />}
              {activeTab === 'seo' && <SeoTab pageMeta={pageMeta} setPageMeta={setPageMeta} activeMetaPage={activeMetaPage} setActiveMetaPage={setActiveMetaPage} isSaving={isSaving} onSave={() => saveSection('page_meta', 'SEO', 'Page SEO Metadata & OG Tags', pageMeta, 13)} />}
              {activeTab === 'menu' && <MenuTab navMenu={navMenu} setNavMenu={setNavMenu} allCategories={allCategories} isSaving={isSaving} onSave={() => saveSection('navigation_menu', 'MENU', 'Navigation & Mega Menu Ordering', navMenu, 14)} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
