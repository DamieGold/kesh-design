import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  History,
  MessageCircle,
  Printer,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { MeasurementGuideModal } from '../components/MeasurementGuideModal';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import {
  BUDGET_RANGES,
  FABRIC_SUPPLY_OPTIONS,
  MEASUREMENT_GUIDE_FIELDS,
  NATIONWIDE_DELIVERY_AREAS,
  NATIONWIDE_DELIVERY_BENEFITS,
  ORDER_SERVICE_OPTIONS,
  STYLE_CATEGORY_OPTIONS,
} from '../data/keshData';
import type {
  MeasurementFields,
  OrderServiceType,
  SavedOrderReceipt,
  StyleCategoryOption,
  UploadedReference,
} from '../types';
import {
  buildDeliverySummary,
  buildFabricSummary,
  buildMeasurementSummary,
  buildWhatsAppUrl,
  formatOrderWhatsAppMessage,
} from '../utils/whatsapp';

const ACCEPTED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];
const MAX_FILES = 10;

export const OrderPage: React.FC = () => {
  const {
    orderDraft,
    setOrderDraft,
    resetOrderDraft,
    allPortfolioItems,
    savedIds,
    orderReceipts,
    saveOrderReceipt,
    showToast,
    siteConfig,
  } = useStore();

  const [uploadedFiles, setUploadedFiles] = useState<UploadedReference[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeReceipt, setActiveReceipt] = useState<SavedOrderReceipt | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedPortfolioItems = useMemo(
    () => allPortfolioItems.filter((item) => orderDraft.selectedGalleryIds.includes(item.id)),
    [allPortfolioItems, orderDraft.selectedGalleryIds]
  );

  // Prioritize already-selected, saved, and category-matched looks in the quick-picker
  const galleryPickerItems = useMemo(() => {
    const preferredCats = new Set<string>();
    switch (orderDraft.serviceType) {
      case 'Corporate Wear':
        preferredCats.add('Corporate Wear');
        break;
      case 'Bridal Wear':
        preferredCats.add('Bridal Wear');
        preferredCats.add('Lace');
        break;
      case 'Traditional Wear':
        preferredCats.add('Native Wear');
        preferredCats.add('Ankara');
        preferredCats.add('Lace');
        break;
      case 'Occasion Wear':
        preferredCats.add('Occasion Dresses');
        preferredCats.add('Lace');
        break;
      case 'Fabric Purchase':
        preferredCats.add('Fabric Collections');
        break;
      default:
        break;
    }
    switch (orderDraft.preferredStyleCategory) {
      case 'Corporate Wear':
        preferredCats.add('Corporate Wear');
        break;
      case 'Ankara Style':
        preferredCats.add('Ankara');
        break;
      case 'Lace Style':
        preferredCats.add('Lace');
        break;
      case 'Native Wear':
        preferredCats.add('Native Wear');
        break;
      case 'Bridal Wear':
        preferredCats.add('Bridal Wear');
        break;
      case 'Reception Dress':
      case 'Birthday Outfit':
      case 'Church Wear':
        preferredCats.add('Occasion Dresses');
        break;
      case 'Casual Chic':
        preferredCats.add('Ready-to-Wear');
        break;
      default:
        break;
    }

    const scoreItem = (id: string, category: string) => {
      if (orderDraft.selectedGalleryIds.includes(id)) return 3;
      if (savedIds.includes(id)) return 2;
      if (preferredCats.has(category)) return 1;
      return 0;
    };

    return [...allPortfolioItems]
      .sort((a, b) => scoreItem(b.id, b.category) - scoreItem(a.id, a.category))
      .slice(0, 8);
  }, [
    allPortfolioItems,
    savedIds,
    orderDraft.selectedGalleryIds,
    orderDraft.serviceType,
    orderDraft.preferredStyleCategory,
  ]);

  const updateField = <K extends keyof typeof orderDraft>(
    key: K,
    value: (typeof orderDraft)[K]
  ) => {
    setOrderDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  const updateMeasurement = (key: keyof MeasurementFields, value: string) => {
    // Allow numbers and single decimal point cleanly
    if (value && !/^\d*\.?\d*$/.test(value)) return;
    setOrderDraft((prev) => ({
      ...prev,
      measurements: {
        ...prev.measurements,
        [key]: value,
      },
    }));
  };

  const toggleGallerySelection = (id: string) => {
    setOrderDraft((prev) => {
      const exists = prev.selectedGalleryIds.includes(id);
      return {
        ...prev,
        selectedGalleryIds: exists
          ? prev.selectedGalleryIds.filter((item) => item !== id)
          : [...prev.selectedGalleryIds, id],
      };
    });
  };

  const processIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const incoming = Array.from(fileList);
    const remainingSlots = MAX_FILES - uploadedFiles.length;

    if (remainingSlots <= 0) {
      setUploadError(`You can upload a maximum of ${MAX_FILES} inspiration files.`);
      return;
    }

    const accepted: UploadedReference[] = [];
    const rejectedNames: string[] = [];

    for (const file of incoming.slice(0, remainingSlots)) {
      if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
        rejectedNames.push(file.name);
        continue;
      }
      const isImage = file.type.startsWith('image/');
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        type: file.type,
        size: file.size,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      });
    }

    if (incoming.length > remainingSlots) {
      setUploadError(
        `Only ${remainingSlots} additional file${remainingSlots === 1 ? '' : 's'} could be added (maximum ${MAX_FILES} files).`
      );
    } else if (rejectedNames.length > 0) {
      setUploadError(
        `Unsupported file format skipped (${rejectedNames.join(', ')}). Accepted: JPG, PNG, WEBP, PDF.`
      );
    }

    if (accepted.length > 0) {
      setUploadedFiles((prev) => [...prev, ...accepted]);
    }
  };

  const removeUploadedFile = (id: string) => {
    setUploadedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const whatsappPreviewText = useMemo(
    () =>
      formatOrderWhatsAppMessage(
        orderDraft,
        selectedPortfolioItems.map((i) => i.title),
        uploadedFiles.map((f) => f.name)
      ),
    [orderDraft, selectedPortfolioItems, uploadedFiles]
  );

  const validateOrder = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!orderDraft.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!orderDraft.phoneNumber.trim() && !orderDraft.whatsappNumber.trim()) {
      nextErrors.phoneNumber = 'Please provide a phone or WhatsApp number.';
    }
    if (
      orderDraft.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderDraft.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (
      orderDraft.deliveryMethod === 'home-delivery' &&
      !orderDraft.deliveryFullAddress.trim() &&
      !orderDraft.deliveryAddress.trim()
    ) {
      nextErrors.deliveryFullAddress =
        'Please enter your delivery address or select Studio Pickup.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Please review the highlighted fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  const createReceiptRecord = (): SavedOrderReceipt => {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    return {
      referenceId: `KD-2026-${randomCode}`,
      createdAt: new Date().toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: orderDraft.fullName.trim(),
      serviceType: orderDraft.serviceType,
      occasionType: orderDraft.occasionType.trim() || 'Bespoke Order',
      preferredDeliveryDate: orderDraft.preferredDeliveryDate || 'To be confirmed',
      deliveryMethod: orderDraft.deliveryMethod,
      deliverySummary: buildDeliverySummary(orderDraft),
      fabricSummary: buildFabricSummary(orderDraft),
      measurementSummary: buildMeasurementSummary(orderDraft),
      selectedStylesCount: selectedPortfolioItems.length,
      uploadedFilesCount: uploadedFiles.length,
      whatsappText: whatsappPreviewText,
    };
  };

  const handleSubmitOrderRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateOrder()) return;
    const receipt = createReceiptRecord();
    saveOrderReceipt(receipt, orderDraft);
    setActiveReceipt(receipt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendViaWhatsApp = () => {
    if (!validateOrder()) return;
    const receipt = createReceiptRecord();
    saveOrderReceipt(receipt, orderDraft);
    setActiveReceipt(receipt);
    const url = buildWhatsAppUrl(whatsappPreviewText, siteConfig.whatsappNumberRaw);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Order summary copied to clipboard.');
    } catch {
      showToast('Unable to copy automatically. Select the text manually.', 'info');
    }
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
              Bespoke Commission Desk
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
              Place Your Order
            </h1>
            <p className="text-[15px] text-[#111111]/75 leading-relaxed">
              Complete your style preferences, centimeter measurements, and fabric choices
              below. Your progress saves automatically in your browser, and you can send
              your structured summary straight to our WhatsApp atelier desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-[#C8A44D]" />
              <span>Saved Receipts ({orderReceipts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetOrderDraft();
                setUploadedFiles([]);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#111111]/15 hover:border-[#111111] text-[#111111]/75 hover:text-[#111111] font-button text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Draft</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Order Receipt Confirmation Card */}
      {activeReceipt && (
        <section className="bg-[#FAF7F2] border-b border-[#C8A44D]/40 py-10">
          <div className="max-w-4xl mx-auto px-5 sm:px-8">
            <div className="bg-white border border-[#C8A44D]/60 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#111111]/10 pb-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#C8A44D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
                      Order Request Saved · {activeReceipt.referenceId}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                      Thank You, {activeReceipt.customerName}
                    </h2>
                    <p className="text-xs text-[#111111]/60 mt-1 tabular-nums">
                      Generated {activeReceipt.createdAt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => handleCopySummary(activeReceipt.whatsappText)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-medium uppercase cursor-pointer"
                  >
                    <ClipboardCopy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111]/20 hover:border-[#C8A44D] font-button text-xs font-medium uppercase cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Receipt</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/55">
                    Service & Occasion
                  </p>
                  <p className="font-medium text-[#111111] mt-0.5">
                    {activeReceipt.serviceType} · {activeReceipt.occasionType}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/55">
                    Preferred Delivery Date
                  </p>
                  <p className="font-medium text-[#111111] mt-0.5 tabular-nums">
                    {activeReceipt.preferredDeliveryDate}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/55">
                    Fabric Details
                  </p>
                  <p className="text-[#111111]/80 mt-0.5">{activeReceipt.fabricSummary}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/55">
                    Measurements
                  </p>
                  <p className="text-[#111111]/80 mt-0.5 tabular-nums">
                    {activeReceipt.measurementSummary}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/55">
                    Delivery
                  </p>
                  <p className="text-[#111111]/80 mt-0.5">{activeReceipt.deliverySummary}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#111111]/10 flex flex-wrap items-center justify-between gap-4 no-print">
                <a
                  href={buildWhatsAppUrl(activeReceipt.whatsappText, siteConfig.whatsappNumberRaw)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C8A44D]" />
                  <span>Open Order In WhatsApp ({siteConfig.whatsappDisplay})</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  className="text-xs font-button uppercase tracking-[0.08em] text-[#111111]/60 hover:text-[#111111] cursor-pointer"
                >
                  Dismiss Receipt Banner
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Saved Order History Drawer */}
      {showHistory && (
        <section className="bg-[#FAF7F2] border-b border-[#111111]/10 py-8 no-print">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-4">
            <h2 className="font-display text-2xl text-[#111111]">
              Browser-Saved Order Receipts
            </h2>
            {orderReceipts.length === 0 ? (
              <p className="text-sm text-[#111111]/65">
                No order requests saved on this device yet. Submit an order request below
                to generate a receipt.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {orderReceipts.map((rec) => (
                  <div
                    key={rec.referenceId}
                    className="bg-white border border-[#111111]/10 p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-button">
                      <span className="font-semibold text-[#C8A44D]">
                        {rec.referenceId}
                      </span>
                      <span className="text-[#111111]/55 tabular-nums">
                        {rec.createdAt}
                      </span>
                    </div>
                    <p className="font-display text-lg text-[#111111]">
                      {rec.customerName}
                    </p>
                    <p className="text-xs text-[#111111]/70">
                      {rec.serviceType} · {rec.occasionType}
                    </p>
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(rec)}
                        className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111] hover:text-[#C8A44D] cursor-pointer"
                      >
                        View Receipt
                      </button>
                      <a
                        href={buildWhatsAppUrl(rec.whatsappText, siteConfig.whatsappNumberRaw)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#C8A44D] hover:text-[#111111]"
                      >
                        Send to WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main Bespoke Order Form + Sticky Live Summary */}
      <section className="py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <form
            onSubmit={handleSubmitOrderRequest}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
          >
            {/* Left 8 Columns: Structured Form Sections */}
            <div className="lg:col-span-8 space-y-12">
              {/* 1. CUSTOMER INFORMATION */}
              <div className="space-y-6 pb-10 border-b border-[#111111]/10">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    01. Customer Information
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Your Contact & Delivery Profile
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="order-fullname"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="order-fullname"
                      type="text"
                      value={orderDraft.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Folake Adeyemi"
                      className={`w-full px-4 py-3 border text-sm focus:outline-none focus:border-[#C8A44D] ${
                        errors.fullName ? 'border-red-500 bg-red-50/40' : 'border-[#111111]/20'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-email"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      value={orderDraft.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full px-4 py-3 border text-sm focus:outline-none focus:border-[#C8A44D] ${
                        errors.email ? 'border-red-500 bg-red-50/40' : 'border-[#111111]/20'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      value={orderDraft.phoneNumber}
                      onChange={(e) => updateField('phoneNumber', e.target.value)}
                      placeholder="e.g. 0805 289 1926"
                      className={`w-full px-4 py-3 border text-sm tabular-nums focus:outline-none focus:border-[#C8A44D] ${
                        errors.phoneNumber
                          ? 'border-red-500 bg-red-50/40'
                          : 'border-[#111111]/20'
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p className="text-xs text-red-600 mt-1">{errors.phoneNumber}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-whatsapp"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      WhatsApp Number
                    </label>
                    <input
                      id="order-whatsapp"
                      type="tel"
                      value={orderDraft.whatsappNumber}
                      onChange={(e) => updateField('whatsappNumber', e.target.value)}
                      placeholder="Same as phone or alternate WhatsApp"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="order-address"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Delivery Address
                    </label>
                    <input
                      id="order-address"
                      type="text"
                      value={orderDraft.deliveryAddress}
                      onChange={(e) => updateField('deliveryAddress', e.target.value)}
                      placeholder="Street address, estate, or area"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-city"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      City
                    </label>
                    <input
                      id="order-city"
                      type="text"
                      value={orderDraft.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="e.g. Ibadan, Lagos, Abuja"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="order-state"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        State
                      </label>
                      <input
                        id="order-state"
                        type="text"
                        value={orderDraft.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        placeholder="Oyo State"
                        className="w-full px-3.5 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="order-country"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        Country
                      </label>
                      <input
                        id="order-country"
                        type="text"
                        value={orderDraft.country}
                        onChange={(e) => updateField('country', e.target.value)}
                        placeholder="Nigeria"
                        className="w-full px-3.5 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. ORDER INFORMATION */}
              <div className="space-y-6 pb-10 border-b border-[#111111]/10">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    02. Order Information
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Service, Event Timeline & Budget
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="order-service"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Service Type
                    </label>
                    <select
                      id="order-service"
                      value={orderDraft.serviceType}
                      onChange={(e) =>
                        updateField('serviceType', e.target.value as OrderServiceType)
                      }
                      className="w-full px-4 py-3 border border-[#111111]/20 bg-white text-sm focus:outline-none focus:border-[#C8A44D]"
                    >
                      {ORDER_SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="order-occasion"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Occasion Type
                    </label>
                    <input
                      id="order-occasion"
                      type="text"
                      value={orderDraft.occasionType}
                      onChange={(e) => updateField('occasionType', e.target.value)}
                      placeholder="e.g. Wedding Guest, Bridal Reception, Executive Conference"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-event-date"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Event Date
                    </label>
                    <input
                      id="order-event-date"
                      type="date"
                      value={orderDraft.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-delivery-date"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Preferred Delivery Date
                    </label>
                    <input
                      id="order-delivery-date"
                      type="date"
                      value={orderDraft.preferredDeliveryDate}
                      onChange={(e) =>
                        updateField('preferredDeliveryDate', e.target.value)
                      }
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="order-budget"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Budget Range
                    </label>
                    <select
                      id="order-budget"
                      value={orderDraft.budgetRange}
                      onChange={(e) => updateField('budgetRange', e.target.value)}
                      className="w-full px-4 py-3 border border-[#111111]/20 bg-white text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. STYLE SELECTION */}
              <div className="space-y-6 pb-10 border-b border-[#111111]/10">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    03. Style Selection
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Choose Your Silhouette Direction
                  </h2>
                  <p className="text-sm text-[#111111]/70">
                    Seen something you love in our gallery? Select it or upload your own
                    inspiration photos.
                  </p>
                </div>

                {/* Preferred Style Category Buttons */}
                <div className="space-y-2">
                  <p className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80">
                    Preferred Style Category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STYLE_CATEGORY_OPTIONS.map((cat) => {
                      const active = orderDraft.preferredStyleCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() =>
                            updateField(
                              'preferredStyleCategory',
                              cat as StyleCategoryOption
                            )
                          }
                          className={`px-3.5 py-2 font-button text-xs font-medium transition-colors cursor-pointer border whitespace-nowrap ${
                            active
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#111111]/80 border-[#111111]/15 hover:border-[#C8A44D]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Gallery Style Picker */}
                <div className="space-y-2.5">
                  <p className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80">
                    Select Looks From Our Gallery ({orderDraft.selectedGalleryIds.length}{' '}
                    selected)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {galleryPickerItems.map((look) => {
                      const selected = orderDraft.selectedGalleryIds.includes(look.id);
                      return (
                        <button
                          key={look.id}
                          type="button"
                          onClick={() => toggleGallerySelection(look.id)}
                          className={`group relative text-left border transition-colors cursor-pointer overflow-hidden ${
                            selected
                              ? 'border-[#C8A44D] ring-1 ring-[#C8A44D]'
                              : 'border-[#111111]/12 hover:border-[#111111]/40'
                          }`}
                        >
                          <div className="aspect-[3/4] overflow-hidden bg-[#FAF7F2]">
                            <ResilientImage
                              src={look.imageUrl}
                              alt={look.title}
                              wrapperClassName="w-full h-full"
                              className="w-full h-full object-cover object-top"
                              fallbackTitle={look.title}
                            />
                          </div>
                          {selected && (
                            <span className="absolute top-2 right-2 w-6 h-6 bg-[#C8A44D] text-[#111111] flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <div className="p-2 bg-white space-y-0.5">
                            <p className="text-[10px] font-button uppercase tracking-[0.06em] text-[#C8A44D] truncate">
                              {look.category}
                            </p>
                            <p className="text-[11px] font-medium text-[#111111] truncate">
                              {look.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-style-notes"
                    className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                  >
                    Custom Design & Neckline Notes
                  </label>
                  <textarea
                    id="order-style-notes"
                    rows={3}
                    value={orderDraft.styleNotes}
                    onChange={(e) => updateField('styleNotes', e.target.value)}
                    placeholder="Share preferred neckline, sleeve style, train length, modesty preferences, or embellishments..."
                    className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                  />
                </div>
              </div>

              {/* 4. OUTFIT INSPIRATION UPLOAD */}
              <div className="space-y-5 pb-10 border-b border-[#111111]/10">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    04. Outfit Inspiration Upload
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Upload Your Style Inspiration
                  </h2>
                  <p className="text-sm text-[#111111]/70">
                    Drag and drop up to 10 reference images or PDF lookbooks (JPG, PNG,
                    WEBP, PDF).
                  </p>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    processIncomingFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed p-8 sm:p-10 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-[#C8A44D] bg-[#FAF7F2]'
                      : 'border-[#111111]/20 bg-[#FAF7F2]/60 hover:border-[#C8A44D]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => {
                      processIncomingFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                  <Upload className="w-7 h-7 text-[#C8A44D] mx-auto mb-3" />
                  <p className="font-display text-lg text-[#111111]">
                    Drop inspiration photos or PDF sketches here
                  </p>
                  <p className="text-xs text-[#111111]/60 mt-1">
                    Or click to browse · Accepted: JPG, PNG, WEBP, PDF ·{' '}
                    <span className="tabular-nums">
                      {uploadedFiles.length} / {MAX_FILES} uploaded
                    </span>
                  </p>
                </div>

                {uploadError && (
                  <p
                    role="alert"
                    className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5"
                  >
                    {uploadError}
                  </p>
                )}

                {uploadedFiles.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="relative border border-[#111111]/12 bg-white overflow-hidden"
                      >
                        {file.previewUrl ? (
                          <div className="aspect-square overflow-hidden bg-[#FAF7F2]">
                            <img
                              src={file.previewUrl}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="aspect-square bg-[#FAF7F2] flex flex-col items-center justify-center p-3 text-center">
                            <FileText className="w-8 h-8 text-[#C8A44D] mb-2" />
                            <span className="text-[11px] font-button uppercase text-[#111111]/70">
                              PDF Reference
                            </span>
                          </div>
                        )}
                        <div className="p-2 flex items-center justify-between gap-2 border-t border-[#111111]/8">
                          <span className="text-[11px] text-[#111111]/75 truncate">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeUploadedFile(file.id)}
                            aria-label={`Remove ${file.name}`}
                            className="text-[#111111]/55 hover:text-red-600 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. MEASUREMENT FORM (CM) */}
              <div className="space-y-6 pb-10 border-b border-[#111111]/10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                      05. Precision Measurements (CM)
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                      Body Measurement Form
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#C8A44D] text-[#111111] hover:bg-[#FAF7F2] font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <Ruler className="w-3.5 h-3.5 text-[#C8A44D]" />
                    <span>Open Measurement Guide</span>
                  </button>
                </div>

                {/* Measurement Assistance Checkbox */}
                <label className="flex items-start gap-3 p-4 bg-[#FAF7F2] border border-[#111111]/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={orderDraft.needMeasurementAssistance}
                    onChange={(e) =>
                      updateField('needMeasurementAssistance', e.target.checked)
                    }
                    className="mt-1 w-4 h-4 accent-[#111111]"
                  />
                  <div>
                    <span className="text-sm font-medium text-[#111111] block">
                      I Need Measurement Assistance
                    </span>
                    <span className="text-xs text-[#111111]/65">
                      Leave any fields blank—our tailor will guide you via WhatsApp video
                      call or schedule an in-studio session in Ibadan.
                    </span>
                  </div>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {MEASUREMENT_GUIDE_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`measure-${field.key}`}
                        className="block text-xs font-medium text-[#111111]/80 mb-1.5"
                      >
                        {field.label}{' '}
                        <span className="text-[11px] text-[#C8A44D]">(CM)</span>
                      </label>
                      <input
                        id={`measure-${field.key}`}
                        type="text"
                        inputMode="decimal"
                        value={orderDraft.measurements[field.key]}
                        onChange={(e) => updateMeasurement(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2.5 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. FABRIC REQUIREMENTS */}
              <div className="space-y-6 pb-10 border-b border-[#111111]/10">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    06. Fabric Requirements
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Textile Supply & Color Direction
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                      orderDraft.fabricOption === 'have-fabric'
                        ? 'border-[#111111] bg-[#FAF7F2]'
                        : 'border-[#111111]/15 hover:border-[#C8A44D]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="fabricOption"
                      checked={orderDraft.fabricOption === 'have-fabric'}
                      onChange={() => updateField('fabricOption', 'have-fabric')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <span className="text-sm font-medium text-[#111111] block">
                        I Have My Fabric
                      </span>
                      <span className="text-xs text-[#111111]/65">
                        I will drop off or waybill my fabric to Kesh Design Atelier.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                      orderDraft.fabricOption === 'supply-fabric'
                        ? 'border-[#111111] bg-[#FAF7F2]'
                        : 'border-[#111111]/15 hover:border-[#C8A44D]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="fabricOption"
                      checked={orderDraft.fabricOption === 'supply-fabric'}
                      onChange={() => updateField('fabricOption', 'supply-fabric')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <span className="text-sm font-medium text-[#111111] block">
                        I Need Kesh Design To Supply Fabric
                      </span>
                      <span className="text-xs text-[#111111]/65">
                        Curated premium fabrics sourced and previewed for your approval.
                      </span>
                    </div>
                  </label>
                </div>

                {orderDraft.fabricOption === 'supply-fabric' && (
                  <div className="space-y-2">
                    <p className="text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80">
                      Preferred Fabric Type
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {FABRIC_SUPPLY_OPTIONS.map((fab) => {
                        const active = orderDraft.fabricType === fab;
                        return (
                          <button
                            key={fab}
                            type="button"
                            onClick={() => updateField('fabricType', fab)}
                            className={`px-3.5 py-2 font-button text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white text-[#111111]/80 border-[#111111]/15 hover:border-[#C8A44D]'
                            }`}
                          >
                            {fab}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="fabric-color"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Color Preference
                    </label>
                    <input
                      id="fabric-color"
                      type="text"
                      value={orderDraft.colorPreference}
                      onChange={(e) => updateField('colorPreference', e.target.value)}
                      placeholder="e.g. Champagne Gold, Emerald, Ivory, Jet Black"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fabric-budget"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Fabric Budget
                    </label>
                    <input
                      id="fabric-budget"
                      type="text"
                      value={orderDraft.fabricBudget}
                      onChange={(e) => updateField('fabricBudget', e.target.value)}
                      placeholder="e.g. ₦45,000 – ₦90,000"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fabric-notes"
                      className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                    >
                      Special Fabric Notes
                    </label>
                    <input
                      id="fabric-notes"
                      type="text"
                      value={orderDraft.fabricNotes}
                      onChange={(e) => updateField('fabricNotes', e.target.value)}
                      placeholder="e.g. Soft skin-friendly lining, matte finish, beaded scallop hem"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                    />
                  </div>
                </div>
              </div>

              {/* 7. DELIVERY SECTION */}
              <div className="space-y-6">
                <div className="space-y-1">
                  <p className="font-button text-xs font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    07. Delivery & Fulfillment
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    Studio Pickup or Nationwide Doorstep Delivery
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label
                    className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                      orderDraft.deliveryMethod === 'studio-pickup'
                        ? 'border-[#111111] bg-[#FAF7F2]'
                        : 'border-[#111111]/15 hover:border-[#C8A44D]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={orderDraft.deliveryMethod === 'studio-pickup'}
                      onChange={() => updateField('deliveryMethod', 'studio-pickup')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <span className="text-sm font-medium text-[#111111] block">
                        Studio Pickup
                      </span>
                      <span className="text-xs text-[#111111]/65">
                        Try on and collect directly at our Ibadan, Oyo State atelier.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                      orderDraft.deliveryMethod === 'home-delivery'
                        ? 'border-[#111111] bg-[#FAF7F2]'
                        : 'border-[#111111]/15 hover:border-[#C8A44D]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={orderDraft.deliveryMethod === 'home-delivery'}
                      onChange={() => updateField('deliveryMethod', 'home-delivery')}
                      className="mt-1 accent-[#111111]"
                    />
                    <div>
                      <span className="text-sm font-medium text-[#111111] block">
                        Home Delivery
                      </span>
                      <span className="text-xs text-[#111111]/65">
                        Secure packaged delivery across Ibadan, Lagos, Abuja & nationwide.
                      </span>
                    </div>
                  </label>
                </div>

                {orderDraft.deliveryMethod === 'home-delivery' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div>
                      <label
                        htmlFor="recipient-name"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        Recipient Name
                      </label>
                      <input
                        id="recipient-name"
                        type="text"
                        value={orderDraft.recipientName}
                        onChange={(e) => updateField('recipientName', e.target.value)}
                        placeholder="Recipient full name"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="recipient-phone"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        Recipient Phone Number
                      </label>
                      <input
                        id="recipient-phone"
                        type="tel"
                        value={orderDraft.recipientPhone}
                        onChange={(e) => updateField('recipientPhone', e.target.value)}
                        placeholder="Phone for delivery rider"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-sm tabular-nums focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="delivery-full-address"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        Full Delivery Address *
                      </label>
                      <input
                        id="delivery-full-address"
                        type="text"
                        value={orderDraft.deliveryFullAddress}
                        onChange={(e) =>
                          updateField('deliveryFullAddress', e.target.value)
                        }
                        placeholder="House/plot number, street, estate, and city"
                        className={`w-full px-4 py-3 border text-sm focus:outline-none focus:border-[#C8A44D] ${
                          errors.deliveryFullAddress
                            ? 'border-red-500 bg-red-50/40'
                            : 'border-[#111111]/20'
                        }`}
                      />
                      {errors.deliveryFullAddress && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.deliveryFullAddress}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="delivery-state"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        State
                      </label>
                      <input
                        id="delivery-state"
                        type="text"
                        value={orderDraft.deliveryState}
                        onChange={(e) => updateField('deliveryState', e.target.value)}
                        placeholder="e.g. Oyo, Lagos, FCT Abuja"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="delivery-landmark"
                        className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80 mb-2"
                      >
                        Nearest Landmark
                      </label>
                      <input
                        id="delivery-landmark"
                        type="text"
                        value={orderDraft.landmark}
                        onChange={(e) => updateField('landmark', e.target.value)}
                        placeholder="e.g. Near Bodija Market / Lekki Phase 1 Gate"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right 4 Columns: Sticky Automatic Order Summary & Actions */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
              <div className="bg-[#FAF7F2] border border-[#111111]/12 p-6 sm:p-7 space-y-5">
                <div className="space-y-1 border-b border-[#111111]/10 pb-4">
                  <p className="font-button text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
                    Automatic Order Summary
                  </p>
                  <h2 className="font-display text-2xl text-[#111111]">
                    Ready For Kesh Design
                  </h2>
                </div>

                <dl className="space-y-3 text-xs sm:text-[13px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">Client</dt>
                    <dd className="font-medium text-[#111111] text-right">
                      {orderDraft.fullName || 'Not entered yet'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">Service</dt>
                    <dd className="font-medium text-[#111111] text-right">
                      {orderDraft.serviceType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">Style Direction</dt>
                    <dd className="font-medium text-[#111111] text-right">
                      {orderDraft.preferredStyleCategory}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">Delivery Date</dt>
                    <dd className="font-medium text-[#111111] text-right tabular-nums">
                      {orderDraft.preferredDeliveryDate || 'Flexible'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">Fabric</dt>
                    <dd className="font-medium text-[#111111] text-right">
                      {orderDraft.fabricOption === 'have-fabric'
                        ? 'Client Fabric'
                        : `Supply: ${orderDraft.fabricType}`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#111111]/60">References</dt>
                    <dd className="font-medium text-[#111111] text-right tabular-nums">
                      {selectedPortfolioItems.length} gallery · {uploadedFiles.length}{' '}
                      uploaded
                    </dd>
                  </div>
                </dl>

                {/* Live WhatsApp Message Preview */}
                <div className="space-y-2 pt-3 border-t border-[#111111]/10">
                  <div className="flex items-center justify-between">
                    <span className="font-button text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111111]/60">
                      WhatsApp Message Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopySummary(whatsappPreviewText)}
                      className="text-[11px] font-button font-semibold text-[#C8A44D] hover:text-[#111111] cursor-pointer"
                    >
                      Copy Text
                    </button>
                  </div>
                  <pre className="p-3.5 bg-white border border-[#111111]/10 text-[11px] leading-relaxed text-[#111111]/80 whitespace-pre-wrap font-sans max-h-52 overflow-y-auto">
                    {whatsappPreviewText}
                  </pre>
                </div>

                {/* Primary & Secondary Order Actions */}
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSendViaWhatsApp}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C8A44D]" />
                    <span>Send Order Via WhatsApp</span>
                  </button>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit Order Request</span>
                  </button>
                </div>

                <p className="text-[11px] text-[#111111]/60 leading-relaxed text-center">
                  WhatsApp Atelier Desk:{' '}
                  <strong className="tabular-nums">{siteConfig.whatsappDisplay}</strong>.
                  If you uploaded inspiration photos, attach them in the WhatsApp chat right
                  after sending your summary.
                </p>
              </div>
            </aside>
          </form>
        </div>
      </section>

      {/* NATIONWIDE DELIVERY SECTION */}
      <section className="bg-[#FAF7F2] border-t border-[#111111]/8 py-18 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-[#C8A44D]">
                <Truck className="w-4 h-4" />
                <span className="font-button text-xs font-semibold tracking-[0.14em] uppercase">
                  Interstate Logistics
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-[#111111]">
                Nationwide Delivery Available
              </h2>
              <p className="text-sm sm:text-[15px] text-[#111111]/75 leading-relaxed">
                Kesh Design delivers completed outfits and fabric orders across Nigeria
                through trusted logistics partners.
              </p>

              <div className="pt-2">
                <p className="font-button text-xs font-semibold tracking-[0.1em] uppercase text-[#111111]/60 mb-3">
                  Active Service Areas
                </p>
                <p className="text-sm text-[#111111]/85 leading-loose">
                  {NATIONWIDE_DELIVERY_AREAS.join('  ·  ')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {NATIONWIDE_DELIVERY_BENEFITS.map((benefit, idx) => (
                <div
                  key={benefit.title}
                  className="bg-white border border-[#111111]/10 p-6 space-y-2"
                >
                  <p className="font-button text-xs text-[#C8A44D] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h3 className="font-display text-xl text-[#111111]">{benefit.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MeasurementGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
};
