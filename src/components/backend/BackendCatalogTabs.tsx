import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  ExternalLink,
  Loader2,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BRAND_IMAGES } from '../../data/keshData';
import {
  deleteClientOrderInbox,
  deleteContactInquiryInbox,
  deleteFabricRecord,
  deleteGalleryRecord,
  deleteServiceRecord,
  saveFabricRecord,
  saveGalleryRecord,
  saveServiceRecord,
  updateClientOrderInbox,
  updateContactInquiryInbox,
} from '../../services/cmsService';
import type {
  ClientOrderRecord,
  ContactInquiryRecord,
  FabricItem,
  GalleryCategory,
  InquiryStatus,
  OrderServiceType,
  OrderStatus,
  PortfolioItem,
  PriceDisplayMode,
  ServiceItem,
} from '../../types';
import { getPriceDisplay } from '../../utils/pricing';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { ResilientImage } from '../ResilientImage';
import { PhotoUploadField } from './PhotoUploadField';

const SERVICE_ICON_OPTIONS: ServiceItem['iconName'][] = [
  'Scissors',
  'Briefcase',
  'Crown',
  'Heart',
  'Sparkles',
  'Compass',
  'Ruler',
  'Layers',
];

const ORDER_SERVICE_TYPES: OrderServiceType[] = [
  'Custom Dress',
  'Corporate Wear',
  'Traditional Wear',
  'Bridal Wear',
  'Occasion Wear',
  'Fabric Purchase',
  'Alteration Service',
];

const GALLERY_CAT_OPTIONS: Exclude<GalleryCategory, 'All'>[] = [
  'Corporate Wear',
  'Native Wear',
  'Ankara',
  'Lace',
  'Bridal Wear',
  'Occasion Dresses',
  'Ready-to-Wear',
  'Fabric Collections',
];

const FABRIC_CAT_OPTIONS: FabricItem['category'][] = [
  'Ankara',
  'Lace',
  'Satin',
  'Silk',
  'Chiffon',
  'Crepe',
  'Aso-Oke',
  'Bridal Fabrics',
];

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string; tone: string }[] = [
  { value: 'new', label: 'New', tone: 'text-amber-700' },
  { value: 'reviewing', label: 'Reviewing', tone: 'text-amber-700' },
  { value: 'in-progress', label: 'In Progress', tone: 'text-[#111111]' },
  { value: 'ready', label: 'Ready', tone: 'text-emerald-700' },
  { value: 'completed', label: 'Completed', tone: 'text-emerald-700' },
];

const INQUIRY_STATUS_OPTIONS: { value: InquiryStatus; label: string; tone: string }[] = [
  { value: 'new', label: 'New', tone: 'text-amber-700' },
  { value: 'replied', label: 'Replied', tone: 'text-emerald-700' },
  { value: 'archived', label: 'Archived', tone: 'text-[#111111]/55' },
];

// ============================================================================
// 1. SERVICES & PRICING MANAGER
// ============================================================================
export const ServicesManager: React.FC = () => {
  const { adminServices, cmsServiceIds, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [benefitsText, setBenefitsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return adminServices;
    return adminServices.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.turnaround.toLowerCase().includes(q)
    );
  }, [adminServices, search]);

  const openEditor = (svc: ServiceItem) => {
    setEditing({
      ...svc,
      priceAmount: svc.priceAmount ?? 0,
      priceMode: svc.priceMode ?? 'quote-only',
      priceUnit: svc.priceUnit ?? 'per outfit',
      showPrice: Boolean(svc.showPrice),
      isActive: svc.isActive !== false,
      sortOrder: svc.sortOrder ?? 100,
    });
    setBenefitsText((svc.benefits || []).join('\n'));
  };

  const openCreate = () => {
    const fresh: ServiceItem = {
      id: `service-${Date.now()}`,
      slug: `service-${Date.now()}`,
      title: '',
      shortTitle: '',
      iconName: 'Scissors',
      tagline: '',
      shortDescription: '',
      overview: '',
      imageUrl: BRAND_IMAGES.heroCouture,
      turnaround: '7–14 business days',
      benefits: ['Precision individual measurements', 'Couture interior finishing'],
      process: [
        { step: 'Consultation', detail: 'Share inspiration, occasion, and fabric preferences.' },
        { step: 'Tailoring & Delivery', detail: 'Expert crafting and fitting or nationwide dispatch.' },
      ],
      faqs: [],
      galleryCategories: ['Occasion Dresses'],
      orderServiceOption: 'Custom Dress',
      priceAmount: 0,
      priceMode: 'starting-from',
      priceUnit: 'per outfit',
      showPrice: false,
      sortOrder: (adminServices.length + 1) * 10,
      isActive: true,
    };
    setEditing(fresh);
    setBenefitsText(fresh.benefits.join('\n'));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      showToast('Please enter a service title.', 'error');
      return;
    }
    setSaving(true);
    try {
      const cleanBenefits = benefitsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      await saveServiceRecord({
        ...editing,
        shortTitle: editing.shortTitle.trim() || editing.title.trim(),
        benefits: cleanBenefits,
      });
      showToast(`Saved "${editing.title}" to the live website.`);
      setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    setDeletingId(id);
    try {
      await deleteServiceRecord(id);
      showToast(`Removed saved record for "${title}".`, 'info');
      if (editing?.id === id) setEditing(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete service.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#111111]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#111111]/15 text-sm focus:outline-none focus:border-[#C8A44D]"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Inline Editor Drawer/Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#C8A44D]/70 p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#111111]/10 pb-4">
            <div>
              <h2 className="font-display text-2xl text-[#111111]">
                {cmsServiceIds.has(editing.id) || editing.title
                  ? `Edit Service: ${editing.title || 'New Service'}`
                  : 'Create New Service'}
              </h2>
              <p className="text-xs text-[#111111]/60 mt-0.5">
                Changes publish immediately to the homepage preview and Services page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close editor"
              className="w-9 h-9 inline-flex items-center justify-center border border-[#111111]/15 hover:border-[#111111] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <PhotoUploadField
            label="Service Featured Photo"
            value={editing.imageUrl}
            folder="services"
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Full Service Title *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Bespoke Bridal Couture"
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Short Card Title
              </label>
              <input
                type="text"
                maxLength={80}
                value={editing.shortTitle}
                onChange={(e) => setEditing({ ...editing, shortTitle: e.target.value })}
                placeholder="e.g. Bridal Couture"
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Turnaround Estimate
              </label>
              <input
                type="text"
                maxLength={80}
                value={editing.turnaround}
                onChange={(e) => setEditing({ ...editing, turnaround: e.target.value })}
                placeholder="e.g. 7–14 business days"
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Editorial Tagline
              </label>
              <input
                type="text"
                maxLength={200}
                value={editing.tagline}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                placeholder="Short poetic subtitle"
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Linked Order Form Category
              </label>
              <select
                value={editing.orderServiceOption}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    orderServiceOption: e.target.value as OrderServiceType,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
              >
                {ORDER_SERVICE_TYPES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                  Icon Style
                </label>
                <select
                  value={editing.iconName}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      iconName: e.target.value as ServiceItem['iconName'],
                    })
                  }
                  className="w-full px-3 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                >
                  {SERVICE_ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={editing.sortOrder ?? 10}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2.5 border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                />
              </div>
            </div>
          </div>

          {/* Optional Naira Pricing & Request Quote Toggle */}
          <div className="border-t border-[#111111]/10 pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Pricing Display (Nigerian Naira ₦)
                </h3>
                <p className="text-xs text-[#111111]/60">
                  Toggle off to hide pricing and show a “Request Quote” button on the website.
                </p>
              </div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(editing.showPrice)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      showPrice: e.target.checked,
                      priceMode: e.target.checked
                        ? editing.priceMode === 'quote-only'
                          ? 'starting-from'
                          : editing.priceMode
                        : 'quote-only',
                    })
                  }
                  className="w-4 h-4 accent-[#111111]"
                />
                <span className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]">
                  Show Price on Website
                </span>
              </label>
            </div>

            {editing.showPrice && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF7F2] p-4 border border-[#111111]/10">
                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                    Price Style
                  </label>
                  <select
                    value={editing.priceMode ?? 'starting-from'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        priceMode: e.target.value as PriceDisplayMode,
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  >
                    <option value="starting-from">Starting From (From ₦...)</option>
                    <option value="fixed">Fixed Price (₦...)</option>
                    <option value="quote-only">Request Quote Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                    Amount in Naira (₦)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000000}
                    step={500}
                    value={editing.priceAmount ?? 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        priceAmount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    placeholder="e.g. 65000"
                    className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                    Unit Label (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editing.priceUnit ?? ''}
                    onChange={(e) => setEditing({ ...editing, priceUnit: e.target.value })}
                    placeholder="e.g. per outfit"
                    className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Short Card Summary (Homepage) *
              </label>
              <textarea
                rows={2}
                required
                maxLength={400}
                value={editing.shortDescription}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Full Service Description (Services Page) *
              </label>
              <textarea
                rows={4}
                required
                maxLength={1500}
                value={editing.overview}
                onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>

            <div>
              <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                Key Benefits (One per line)
              </label>
              <textarea
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#111111]/10">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#111111]/80">
              <input
                type="checkbox"
                checked={editing.isActive !== false}
                onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                className="w-4 h-4 accent-[#111111]"
              />
              <span>Visible on public website</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 border border-[#111111]/20 text-xs font-button font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>{saving ? 'Saving...' : 'Save Service'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Services Table/List */}
      <div className="bg-white border border-[#111111]/10 divide-y divide-[#111111]/8">
        {filtered.map((svc) => {
          const price = getPriceDisplay(svc);
          const isSavedInCms = cmsServiceIds.has(svc.id);
          return (
            <div
              key={svc.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 shrink-0 border border-[#111111]/10 overflow-hidden bg-[#FAF7F2]">
                  <ResilientImage
                    src={svc.imageUrl}
                    alt={svc.title}
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg text-[#111111] truncate">{svc.title}</h3>
                    {svc.isActive === false && (
                      <span className="text-xs text-amber-700 font-medium">· Hidden</span>
                    )}
                  </div>
                  <p className="text-xs text-[#111111]/60 truncate">
                    {svc.turnaround} ·{' '}
                    <span className="tabular-nums font-medium text-[#111111]">
                      {price.hasVisiblePrice
                        ? `${price.label}${price.unit ? ` ${price.unit}` : ''}`
                        : 'Request Quote'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditor(svc)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111]/20 hover:border-[#C8A44D] text-xs font-button font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {isSavedInCms && (
                  <button
                    type="button"
                    disabled={deletingId === svc.id}
                    onClick={() => void handleDelete(svc.id, svc.title)}
                    title="Delete custom record / reset to default"
                    className="inline-flex items-center justify-center w-9 h-9 border border-[#111111]/15 hover:border-red-600 hover:text-red-600 text-[#111111]/60 transition-colors cursor-pointer"
                  >
                    {deletingId === svc.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 2. GALLERY & FABRIC STORE MANAGER
// ============================================================================
export const GalleryAndFabricsManager: React.FC = () => {
  const {
    adminGalleryItems,
    cmsGalleryIds,
    adminFabrics,
    cmsFabricIds,
    showToast,
  } = useStore();
  const [subTab, setSubTab] = useState<'gallery' | 'fabrics'>('gallery');
  const [search, setSearch] = useState('');

  // Gallery editor state
  const [editingLook, setEditingLook] = useState<PortfolioItem | null>(null);
  const [savingLook, setSavingLook] = useState(false);

  // Fabric editor state
  const [editingFabric, setEditingFabric] = useState<FabricItem | null>(null);
  const [swatchesText, setSwatchesText] = useState('');
  const [savingFabric, setSavingFabric] = useState(false);

  const filteredGallery = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return adminGalleryItems;
    return adminGalleryItems.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.fabricUsed.toLowerCase().includes(q)
    );
  }, [adminGalleryItems, search]);

  const filteredFabrics = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return adminFabrics;
    return adminFabrics.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.availability.toLowerCase().includes(q)
    );
  }, [adminFabrics, search]);

  const handleSaveLook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLook || !editingLook.title.trim()) {
      showToast('Please enter a look title.', 'error');
      return;
    }
    setSavingLook(true);
    try {
      await saveGalleryRecord(editingLook);
      showToast(`Published "${editingLook.title}" to Gallery.`);
      setEditingLook(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save gallery item.', 'error');
    } finally {
      setSavingLook(false);
    }
  };

  const handleSaveFabric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFabric || !editingFabric.name.trim()) {
      showToast('Please enter a fabric name.', 'error');
      return;
    }
    setSavingFabric(true);
    try {
      const swatches = swatchesText
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^#[0-9a-fA-F]{3,6}$/.test(s));
      await saveFabricRecord({
        ...editingFabric,
        swatches: swatches.length > 0 ? swatches : ['#111111', '#C8A44D'],
      });
      showToast(`Published "${editingFabric.name}" to Fabric Store.`);
      setEditingFabric(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save fabric item.', 'error');
    } finally {
      setSavingFabric(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tabs + Search + Add CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex border border-[#111111]/15 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => {
              setSubTab('gallery');
              setSearch('');
            }}
            className={`px-4 py-2 font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'gallery'
                ? 'bg-[#111111] text-white'
                : 'text-[#111111]/70 hover:text-[#111111]'
            }`}
          >
            Portfolio Gallery ({adminGalleryItems.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('fabrics');
              setSearch('');
            }}
            className={`px-4 py-2 font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'fabrics'
                ? 'bg-[#111111] text-white'
                : 'text-[#111111]/70 hover:text-[#111111]'
            }`}
          >
            Fabric Store ({adminFabrics.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#111111]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={subTab === 'gallery' ? 'Search gallery looks...' : 'Search fabrics...'}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#111111]/15 text-sm focus:outline-none focus:border-[#C8A44D]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (subTab === 'gallery') {
                setEditingLook({
                  id: `look-${Date.now()}`,
                  title: '',
                  category: 'Occasion Dresses',
                  subCategory: 'Atelier Collection',
                  imageUrl: BRAND_IMAGES.heroCouture,
                  aspect: 'portrait',
                  description: '',
                  craftsmanshipNote: 'Precision bespoke cut and couture finishing.',
                  fabricUsed: '',
                  source: 'cms',
                  isHeroCandidate: false,
                  isBehindTheScenes: false,
                  sortOrder: 1,
                  isActive: true,
                });
              } else {
                const fresh: FabricItem = {
                  id: `fabric-${Date.now()}`,
                  name: '',
                  category: 'Lace',
                  description: '',
                  idealFor: 'Weddings, traditional ceremonies, and bespoke dresses',
                  originNote: 'Curated by Kesh Design Ibadan',
                  availability: 'In Stock',
                  priceGuidance: 'Available per yard or 5-yard bundle',
                  imageUrl: BRAND_IMAGES.fabricCollection,
                  swatches: ['#111111', '#C8A44D', '#FAF7F2'],
                  priceAmount: 0,
                  priceMode: 'starting-from',
                  priceUnit: 'per 5 yards',
                  showPrice: false,
                  sortOrder: 1,
                  isActive: true,
                };
                setEditingFabric(fresh);
                setSwatchesText(fresh.swatches.join(', '));
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{subTab === 'gallery' ? 'Add Gallery Look' : 'Add Fabric Item'}</span>
          </button>
        </div>
      </div>

      {/* GALLERY TAB */}
      {subTab === 'gallery' && (
        <div className="space-y-6">
          {editingLook && (
            <form
              onSubmit={handleSaveLook}
              className="bg-white border border-[#C8A44D]/70 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#111111]/10 pb-4">
                <h2 className="font-display text-2xl text-[#111111]">
                  {editingLook.title ? `Edit Look: ${editingLook.title}` : 'Upload New Gallery Look'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingLook(null)}
                  className="w-9 h-9 inline-flex items-center justify-center border border-[#111111]/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <PhotoUploadField
                label="Design Photo"
                value={editingLook.imageUrl}
                folder="gallery"
                aspectClass="aspect-[3/4]"
                onChange={(url) => setEditingLook({ ...editingLook, imageUrl: url })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Look Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={editingLook.title}
                    onChange={(e) => setEditingLook({ ...editingLook, title: e.target.value })}
                    placeholder="e.g. Emerald French Lace Reception Gown"
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Portfolio Category
                  </label>
                  <select
                    value={editingLook.category}
                    onChange={(e) =>
                      setEditingLook({
                        ...editingLook,
                        category: e.target.value as Exclude<GalleryCategory, 'All'>,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                  >
                    {GALLERY_CAT_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Fabric Used
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={editingLook.fabricUsed}
                    onChange={(e) => setEditingLook({ ...editingLook, fabricUsed: e.target.value })}
                    placeholder="e.g. Beaded Guipure Lace & Raw Silk"
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Frame Aspect Ratio
                  </label>
                  <select
                    value={editingLook.aspect}
                    onChange={(e) =>
                      setEditingLook({
                        ...editingLook,
                        aspect: e.target.value as PortfolioItem['aspect'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                  >
                    <option value="portrait">Portrait (4:5)</option>
                    <option value="tall">Tall Editorial (3:4)</option>
                    <option value="landscape">Wide (4:3)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                  Style Description
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={editingLook.description}
                  onChange={(e) => setEditingLook({ ...editingLook, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                />
              </div>

              <div>
                <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                  Craftsmanship Note
                </label>
                <input
                  type="text"
                  maxLength={400}
                  value={editingLook.craftsmanshipNote}
                  onChange={(e) =>
                    setEditingLook({ ...editingLook, craftsmanshipNote: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#111111]/10">
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingLook.isBehindTheScenes)}
                      onChange={(e) =>
                        setEditingLook({ ...editingLook, isBehindTheScenes: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#111111]"
                    />
                    <span>Show in About Studio Strip</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingLook.isActive !== false}
                      onChange={(e) =>
                        setEditingLook({ ...editingLook, isActive: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#111111]"
                    />
                    <span>Visible in Gallery</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingLook(null)}
                    className="px-5 py-2.5 border border-[#111111]/20 text-xs font-button font-semibold uppercase tracking-[0.08em] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingLook}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer disabled:opacity-60"
                  >
                    {savingLook ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{savingLook ? 'Publishing...' : 'Save Look'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredGallery.map((look) => {
              const inCms = cmsGalleryIds.has(look.id);
              return (
                <div
                  key={look.id}
                  className="bg-white border border-[#111111]/10 flex flex-col overflow-hidden"
                >
                  <div className="aspect-[4/3] bg-[#FAF7F2] overflow-hidden">
                    <ResilientImage
                      src={look.imageUrl}
                      alt={look.title}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-button uppercase tracking-[0.08em] text-[#C8A44D]">
                        {look.category}
                      </p>
                      <h3 className="font-display text-lg text-[#111111] leading-snug">
                        {look.title}
                      </h3>
                      <p className="text-xs text-[#111111]/60 line-clamp-2">{look.description}</p>
                    </div>
                    <div className="pt-3 border-t border-[#111111]/8 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingLook({ ...look })}
                        className="inline-flex items-center gap-1.5 text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111] hover:text-[#C8A44D] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      {inCms && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteGalleryRecord(look.id);
                            showToast(`Removed "${look.title}".`, 'info');
                          }}
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FABRIC STORE TAB */}
      {subTab === 'fabrics' && (
        <div className="space-y-6">
          {editingFabric && (
            <form
              onSubmit={handleSaveFabric}
              className="bg-white border border-[#C8A44D]/70 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#111111]/10 pb-4">
                <h2 className="font-display text-2xl text-[#111111]">
                  {editingFabric.name ? `Edit Fabric: ${editingFabric.name}` : 'Add Fabric Store Item'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingFabric(null)}
                  className="w-9 h-9 inline-flex items-center justify-center border border-[#111111]/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <PhotoUploadField
                label="Fabric Photo"
                value={editingFabric.imageUrl}
                folder="fabrics"
                aspectClass="aspect-square"
                onChange={(url) => setEditingFabric({ ...editingFabric, imageUrl: url })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Fabric Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingFabric.name}
                    onChange={(e) => setEditingFabric({ ...editingFabric, name: e.target.value })}
                    placeholder="e.g. Royal Swiss Voile Lace"
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Fabric Category
                  </label>
                  <select
                    value={editingFabric.category}
                    onChange={(e) =>
                      setEditingFabric({
                        ...editingFabric,
                        category: e.target.value as FabricItem['category'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                  >
                    {FABRIC_CAT_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Availability Status
                  </label>
                  <select
                    value={editingFabric.availability}
                    onChange={(e) =>
                      setEditingFabric({
                        ...editingFabric,
                        availability: e.target.value as FabricItem['availability'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Limited Edition">Limited Edition</option>
                    <option value="Curated to Order">Curated to Order</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Color Swatches (Hex codes, comma-separated)
                  </label>
                  <input
                    type="text"
                    value={swatchesText}
                    onChange={(e) => setSwatchesText(e.target.value)}
                    placeholder="#111111, #C8A44D, #FAF7F2"
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>
              </div>

              {/* Optional Naira Pricing + Request Quote Toggle */}
              <div className="border-t border-[#111111]/10 pt-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      Fabric Pricing (Nigerian Naira ₦)
                    </h3>
                    <p className="text-xs text-[#111111]/60">
                      Turn off to hide the price and invite clients to request a live quote.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(editingFabric.showPrice)}
                      onChange={(e) =>
                        setEditingFabric({
                          ...editingFabric,
                          showPrice: e.target.checked,
                          priceMode: e.target.checked
                            ? editingFabric.priceMode === 'quote-only'
                              ? 'fixed'
                              : editingFabric.priceMode
                            : 'quote-only',
                        })
                      }
                      className="w-4 h-4 accent-[#111111]"
                    />
                    <span className="text-xs font-button font-semibold uppercase tracking-[0.06em]">
                      Show Price on Website
                    </span>
                  </label>
                </div>

                {editingFabric.showPrice && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF7F2] p-4 border border-[#111111]/10">
                    <div>
                      <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                        Price Style
                      </label>
                      <select
                        value={editingFabric.priceMode ?? 'fixed'}
                        onChange={(e) =>
                          setEditingFabric({
                            ...editingFabric,
                            priceMode: e.target.value as PriceDisplayMode,
                          })
                        }
                        className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                      >
                        <option value="fixed">Fixed Price (₦...)</option>
                        <option value="starting-from">Starting From (From ₦...)</option>
                        <option value="quote-only">Request Quote Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                        Amount in Naira (₦)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50000000}
                        step={500}
                        value={editingFabric.priceAmount ?? 0}
                        onChange={(e) =>
                          setEditingFabric({
                            ...editingFabric,
                            priceAmount: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        placeholder="e.g. 35000"
                        className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                        Unit Label
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={editingFabric.priceUnit ?? ''}
                        onChange={(e) =>
                          setEditingFabric({ ...editingFabric, priceUnit: e.target.value })
                        }
                        placeholder="e.g. per 5 yards"
                        className="w-full px-3 py-2 bg-white border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                    Fabric Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={600}
                    value={editingFabric.description}
                    onChange={(e) =>
                      setEditingFabric({ ...editingFabric, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Ideal For
                    </label>
                    <input
                      type="text"
                      maxLength={250}
                      value={editingFabric.idealFor}
                      onChange={(e) =>
                        setEditingFabric({ ...editingFabric, idealFor: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-1.5">
                      Pricing / Ordering Note
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={editingFabric.priceGuidance}
                      onChange={(e) =>
                        setEditingFabric({ ...editingFabric, priceGuidance: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#111111]/10">
                <button
                  type="button"
                  onClick={() => setEditingFabric(null)}
                  className="px-5 py-2.5 border border-[#111111]/20 text-xs font-button font-semibold uppercase tracking-[0.08em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFabric}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer disabled:opacity-60"
                >
                  {savingFabric ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{savingFabric ? 'Saving...' : 'Save Fabric'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#111111]/10 divide-y divide-[#111111]/8">
            {filteredFabrics.map((fab) => {
              const price = getPriceDisplay(fab);
              const inCms = cmsFabricIds.has(fab.id);
              return (
                <div
                  key={fab.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 shrink-0 border border-[#111111]/10 overflow-hidden bg-[#FAF7F2]">
                      <ResilientImage
                        src={fab.imageUrl}
                        alt={fab.name}
                        wrapperClassName="w-full h-full"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-display text-lg text-[#111111] truncate">{fab.name}</h3>
                      <p className="text-xs text-[#111111]/60">
                        {fab.category} · {fab.availability} ·{' '}
                        <span className="tabular-nums font-medium text-[#111111]">
                          {price.hasVisiblePrice
                            ? `${price.label}${price.unit ? ` ${price.unit}` : ''}`
                            : 'Request Quote'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFabric({
                          ...fab,
                          priceAmount: fab.priceAmount ?? 0,
                          priceMode: fab.priceMode ?? 'quote-only',
                          priceUnit: fab.priceUnit ?? 'per 5 yards',
                          showPrice: Boolean(fab.showPrice),
                        });
                        setSwatchesText((fab.swatches || []).join(', '));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111]/20 hover:border-[#C8A44D] text-xs font-button font-semibold uppercase tracking-[0.06em] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    {inCms && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteFabricRecord(fab.id);
                          showToast(`Removed saved record for "${fab.name}".`, 'info');
                        }}
                        className="inline-flex items-center justify-center w-9 h-9 border border-[#111111]/15 hover:border-red-600 hover:text-red-600 text-[#111111]/60 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. CLIENT ORDERS & CONTACT INQUIRIES INBOX
// ============================================================================
export const OrdersAndInquiriesInbox: React.FC = () => {
  const { cmsOrders, cmsInquiries, isLoadingInbox, showToast } = useStore();
  const [subTab, setSubTab] = useState<'orders' | 'inquiries'>('orders');
  const [search, setSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<ClientOrderRecord | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<ContactInquiryRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<string>('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cmsOrders.filter((o) => {
      const statusOk = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      const textOk =
        !q ||
        o.customerName.toLowerCase().includes(q) ||
        o.referenceId.toLowerCase().includes(q) ||
        o.serviceType.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [cmsOrders, orderStatusFilter, search]);

  const filteredInquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cmsInquiries;
    return cmsInquiries.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.subject.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q)
    );
  }, [cmsInquiries, search]);

  const handleSaveOrderMeta = async () => {
    if (!selectedOrder) return;
    setSavingUpdate(true);
    try {
      await updateClientOrderInbox(
        selectedOrder.id,
        statusDraft as OrderStatus,
        notesDraft
      );
      setSelectedOrder({
        ...selectedOrder,
        status: statusDraft as OrderStatus,
        adminNotes: notesDraft,
      });
      showToast(`Updated order ${selectedOrder.referenceId}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update order.', 'error');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSaveInquiryMeta = async () => {
    if (!selectedInquiry) return;
    setSavingUpdate(true);
    try {
      await updateContactInquiryInbox(
        selectedInquiry.id,
        statusDraft as InquiryStatus,
        notesDraft
      );
      setSelectedInquiry({
        ...selectedInquiry,
        status: statusDraft as InquiryStatus,
        adminNotes: notesDraft,
      });
      showToast(`Updated inquiry from ${selectedInquiry.name}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update inquiry.', 'error');
    } finally {
      setSavingUpdate(false);
    }
  };

  const buildClientReplyLink = (phone: string, text: string) => {
    const clean = phone.replace(/\D/g, '');
    const normalized = clean.startsWith('0') ? `234${clean.slice(1)}` : clean;
    return buildWhatsAppUrl(text, normalized || undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex border border-[#111111]/15 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => {
              setSubTab('orders');
              setSelectedInquiry(null);
            }}
            className={`px-4 py-2 font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'orders'
                ? 'bg-[#111111] text-white'
                : 'text-[#111111]/70 hover:text-[#111111]'
            }`}
          >
            Client Orders ({cmsOrders.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('inquiries');
              setSelectedOrder(null);
            }}
            className={`px-4 py-2 font-button text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'inquiries'
                ? 'bg-[#111111] text-white'
                : 'text-[#111111]/70 hover:text-[#111111]'
            }`}
          >
            Contact Inquiries ({cmsInquiries.length})
          </button>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#111111]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              subTab === 'orders' ? 'Search by client or reference...' : 'Search inquiries...'
            }
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#111111]/15 text-sm focus:outline-none focus:border-[#C8A44D]"
          />
        </div>
      </div>

      {isLoadingInbox ? (
        <div className="bg-white border border-[#111111]/10 p-10 text-center text-sm text-[#111111]/60 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8A44D]" />
          <span>Loading live atelier inbox...</span>
        </div>
      ) : subTab === 'orders' ? (
        <div className="space-y-4">
          {/* Status filter bar */}
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'new', 'reviewing', 'in-progress', 'ready', 'completed'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3.5 py-1.5 text-xs font-button uppercase tracking-[0.06em] border cursor-pointer transition-colors ${
                    orderStatusFilter === st
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111]/70 border-[#111111]/15 hover:border-[#C8A44D]'
                  }`}
                >
                  {st === 'all' ? 'All Statuses' : st.replace('-', ' ')}
                </button>
              )
            )}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#111111]/10 p-12 text-center space-y-2">
              <p className="font-display text-xl text-[#111111]">No Client Orders Yet</p>
              <p className="text-xs sm:text-sm text-[#111111]/65 max-w-md mx-auto">
                Whenever a client submits the Bespoke Order form on your website, their full
                measurements, style notes, and contact details appear right here in real time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 bg-white border border-[#111111]/10 divide-y divide-[#111111]/8">
                {filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_OPTIONS.find((s) => s.value === order.status) ??
                    ORDER_STATUS_OPTIONS[0];
                  const active = selectedOrder?.id === order.id;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => {
                        setSelectedOrder(order);
                        setStatusDraft(order.status);
                        setNotesDraft(order.adminNotes);
                      }}
                      className={`w-full text-left p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5 ${
                        active ? 'bg-[#FAF7F2]' : 'hover:bg-[#FAF7F2]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#111111] tabular-nums">
                          {order.referenceId}
                        </span>
                        <span className={`font-button uppercase tracking-[0.06em] font-semibold ${statusMeta.tone}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="font-display text-lg text-[#111111]">{order.customerName}</p>
                      <p className="text-xs text-[#111111]/65 tabular-nums">
                        {order.serviceType} · {order.occasionType || 'Bespoke'} · {order.createdAtLabel}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6 bg-white border border-[#111111]/10 p-6 space-y-5">
                {!selectedOrder ? (
                  <p className="text-sm text-[#111111]/60 py-10 text-center">
                    Select an order on the left to review full measurements, update status, or
                    message the client on WhatsApp.
                  </p>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4 border-b border-[#111111]/10 pb-4">
                      <div>
                        <p className="font-mono text-xs text-[#C8A44D] tabular-nums">
                          {selectedOrder.referenceId} · {selectedOrder.createdAtLabel}
                        </p>
                        <h3 className="font-display text-2xl text-[#111111] mt-1">
                          {selectedOrder.customerName}
                        </h3>
                        <p className="text-xs text-[#111111]/65 mt-1 tabular-nums">
                          {[selectedOrder.phoneNumber, selectedOrder.whatsappNumber, selectedOrder.email]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteClientOrderInbox(selectedOrder.id);
                          showToast(`Deleted order ${selectedOrder.referenceId}.`, 'info');
                          setSelectedOrder(null);
                        }}
                        title="Delete order"
                        className="w-9 h-9 inline-flex items-center justify-center border border-[#111111]/15 hover:border-red-600 hover:text-red-600 text-[#111111]/60 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-3 text-xs sm:text-sm text-[#111111]/80">
                      <p>
                        <strong className="text-[#111111]">Service:</strong>{' '}
                        {selectedOrder.serviceType} ({selectedOrder.preferredStyleCategory || 'Custom'})
                      </p>
                      <p>
                        <strong className="text-[#111111]">Occasion / Delivery Date:</strong>{' '}
                        {selectedOrder.occasionType || '—'} ·{' '}
                        <span className="tabular-nums">
                          {selectedOrder.preferredDeliveryDate || 'Flexible'}
                        </span>
                      </p>
                      {selectedOrder.budgetRange && (
                        <p>
                          <strong className="text-[#111111]">Budget Range:</strong>{' '}
                          {selectedOrder.budgetRange}
                        </p>
                      )}
                      <p>
                        <strong className="text-[#111111]">Fabric:</strong>{' '}
                        {selectedOrder.fabricSummary}
                      </p>
                      <p>
                        <strong className="text-[#111111]">Delivery:</strong>{' '}
                        {selectedOrder.deliverySummary}
                      </p>
                      <div className="p-3.5 bg-[#FAF7F2] border border-[#111111]/10 space-y-1">
                        <p className="text-[11px] font-button uppercase tracking-[0.08em] text-[#C8A44D]">
                          Measurements (CM)
                        </p>
                        <p className="text-xs leading-relaxed tabular-nums">
                          {selectedOrder.measurementSummary}
                        </p>
                      </div>
                      {selectedOrder.styleNotes && (
                        <p>
                          <strong className="text-[#111111]">Client Notes:</strong>{' '}
                          {selectedOrder.styleNotes}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#111111]/10 space-y-4">
                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                          Order Status
                        </label>
                        <select
                          value={statusDraft}
                          onChange={(e) => setStatusDraft(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                          Private Atelier Notes
                        </label>
                        <textarea
                          rows={3}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Fitting date, quoted price, deposit paid, tailor assigned..."
                          className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={savingUpdate}
                          onClick={() => void handleSaveOrderMeta()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer disabled:opacity-60"
                        >
                          {savingUpdate ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Save Status & Notes</span>
                        </button>

                        {(selectedOrder.whatsappNumber || selectedOrder.phoneNumber) && (
                          <a
                            href={buildClientReplyLink(
                              selectedOrder.whatsappNumber || selectedOrder.phoneNumber,
                              `Hello ${selectedOrder.customerName}, this is Kesh Design regarding your bespoke order ${selectedOrder.referenceId} (${selectedOrder.serviceType}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.06em] whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                            <span>WhatsApp Client</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.length === 0 ? (
            <div className="bg-white border border-[#111111]/10 p-12 text-center space-y-2">
              <p className="font-display text-xl text-[#111111]">No Contact Inquiries Yet</p>
              <p className="text-xs sm:text-sm text-[#111111]/65 max-w-md mx-auto">
                Messages submitted on your Contact page will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 bg-white border border-[#111111]/10 divide-y divide-[#111111]/8">
                {filteredInquiries.map((inq) => {
                  const active = selectedInquiry?.id === inq.id;
                  const meta =
                    INQUIRY_STATUS_OPTIONS.find((s) => s.value === inq.status) ??
                    INQUIRY_STATUS_OPTIONS[0];
                  return (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => {
                        setSelectedInquiry(inq);
                        setStatusDraft(inq.status);
                        setNotesDraft(inq.adminNotes);
                      }}
                      className={`w-full text-left p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5 ${
                        active ? 'bg-[#FAF7F2]' : 'hover:bg-[#FAF7F2]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#111111]/70">{inq.subject}</span>
                        <span className={`font-button uppercase tracking-[0.06em] font-semibold ${meta.tone}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="font-display text-lg text-[#111111]">{inq.name}</p>
                      <p className="text-xs text-[#111111]/60 line-clamp-1">{inq.message}</p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6 bg-white border border-[#111111]/10 p-6 space-y-5">
                {!selectedInquiry ? (
                  <p className="text-sm text-[#111111]/60 py-10 text-center">
                    Select a contact message on the left to read and reply.
                  </p>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4 border-b border-[#111111]/10 pb-4">
                      <div>
                        <p className="text-xs text-[#C8A44D] font-button uppercase tracking-[0.08em]">
                          {selectedInquiry.subject} · {selectedInquiry.createdAtLabel}
                        </p>
                        <h3 className="font-display text-2xl text-[#111111] mt-1">
                          {selectedInquiry.name}
                        </h3>
                        <p className="text-xs text-[#111111]/65 mt-1 tabular-nums">
                          {selectedInquiry.email}
                          {selectedInquiry.phone ? ` · ${selectedInquiry.phone}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteContactInquiryInbox(selectedInquiry.id);
                          showToast(`Deleted inquiry from ${selectedInquiry.name}.`, 'info');
                          setSelectedInquiry(null);
                        }}
                        className="w-9 h-9 inline-flex items-center justify-center border border-[#111111]/15 hover:border-red-600 hover:text-red-600 text-[#111111]/60 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4 bg-[#FAF7F2] border border-[#111111]/10 text-sm text-[#111111]/85 leading-relaxed whitespace-pre-wrap">
                      {selectedInquiry.message}
                    </div>

                    <div className="space-y-4 pt-2">
                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                          Inquiry Status
                        </label>
                        <select
                          value={statusDraft}
                          onChange={(e) => setStatusDraft(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm bg-white focus:outline-none focus:border-[#C8A44D]"
                        >
                          {INQUIRY_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/75 mb-1.5">
                          Private Notes
                        </label>
                        <textarea
                          rows={2}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#111111]/18 text-sm focus:outline-none focus:border-[#C8A44D]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={savingUpdate}
                          onClick={() => void handleSaveInquiryMeta()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Update</span>
                        </button>
                        {selectedInquiry.phone && (
                          <a
                            href={buildClientReplyLink(
                              selectedInquiry.phone,
                              `Hello ${selectedInquiry.name}, thank you for contacting Kesh Design regarding "${selectedInquiry.subject}".`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111]/20 hover:border-[#C8A44D] text-xs font-button font-semibold uppercase tracking-[0.06em]"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#C8A44D]" />
                            <span>Reply on WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
