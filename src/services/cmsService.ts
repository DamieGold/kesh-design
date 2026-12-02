import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { BRAND_IMAGES, BRAND_INFO } from '../data/keshData';
import type {
  FabricItem,
  FaqItem,
  InquiryStatus,
  OrderFormState,
  OrderStatus,
  PortfolioItem,
  SavedOrderReceipt,
  ServiceItem,
  SiteConfig,
} from '../types';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroEyebrow: 'Ibadan Atelier · Est. 2018 · Bespoke Women’s Fashion',
  heroTitle: 'Tailored Elegance for Every Woman',
  heroSubtitle:
    'At Kesh Design, we create beautifully tailored outfits that celebrate confidence, sophistication, and individuality. From corporate wear and traditional attire to bespoke occasion dresses and premium fabrics, we bring your fashion dreams to life with exceptional craftsmanship and attention to detail.',
  heroImageUrl: BRAND_IMAGES.heroCouture,
  heroCaptionTitle: 'Signature Couture & Bespoke Tailoring',
  heroCaptionSubtitle: `Founded by ${BRAND_INFO.founder} · Ibadan, Nigeria`,
  heroPrimaryCtaLabel: 'Book Consultation',
  heroPrimaryCtaTarget: 'order',
  heroSecondaryCtaLabel: 'Order on WhatsApp',
  heroSecondaryCtaTarget: 'https://wa.me/2348052891926',
  heroTertiaryCtaLabel: 'View Gallery',
  heroTertiaryCtaTarget: 'gallery',
  headerCtaLabel: 'Order Now',
  headerCtaTarget: 'order',
  aboutPreviewEyebrow: 'The Atelier Story',
  aboutPreviewHeading: 'Fashion Designed Around You',
  aboutPreviewQuote:
    'Every woman deserves garments cut with reverence for her form, her story, and the room she is about to command.',
  aboutPreviewBody: `Founded by ${BRAND_INFO.founder}, Kesh Design is dedicated to helping women look and feel their absolute best through expertly crafted fashion that reflects elegance, confidence, and individuality. From our Ibadan atelier to doorsteps across Nigeria, every piece is shaped with timeless luxury finishing.`,
  aboutPreviewCtaLabel: 'Learn More',
  aboutPreviewImageUrl: BRAND_IMAGES.founderPortrait,
  finalCtaEyebrow: 'Begin Your Commission',
  finalCtaHeading: 'Ready To Create Your Dream Outfit?',
  finalCtaBody:
    'Whether you have a sketch, inspiration photo, or a unique design idea, Kesh Design is ready to bring it to life.',
  finalPrimaryCtaLabel: 'Place an Order',
  finalSecondaryCtaLabel: 'Chat on WhatsApp',
  brandName: BRAND_INFO.name,
  brandTagline: BRAND_INFO.tagline,
  founderName: BRAND_INFO.founder,
  location: BRAND_INFO.location,
  email: BRAND_INFO.email,
  whatsappNumberRaw: BRAND_INFO.whatsappNumberRaw,
  whatsappDisplay: BRAND_INFO.whatsappDisplay,
  phones: [...BRAND_INFO.phones],
  hours: BRAND_INFO.hours.map((h) => ({ ...h })),
  socials: BRAND_INFO.socials.map((s) => ({ ...s })),
};

const VALID_INTERNAL_ROUTES = new Set([
  'home',
  'about',
  'services',
  'fabrics',
  'gallery',
  'order',
  'faqs',
  'contact',
]);

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : fallback;
  return str.slice(0, maxLen);
}

export function sanitizeCtaTarget(val: string, fallback = 'order'): string {
  const clean = val.trim().slice(0, 250);
  if (VALID_INTERNAL_ROUTES.has(clean)) return clean;
  if (
    clean.startsWith('https://') ||
    clean.startsWith('mailto:') ||
    clean.startsWith('tel:')
  ) {
    return clean;
  }
  return fallback;
}

export function sanitizeImageRef(val: string, fallback: string): string {
  const clean = val.trim().slice(0, 500);
  if (
    clean.startsWith('/') ||
    clean.startsWith('https://') ||
    /^firestore-media:\/\/[a-zA-Z0-9_-]+$/.test(clean)
  ) {
    return clean;
  }
  return fallback;
}

export function sanitizeDocId(input: string, prefix: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `${prefix}-${Date.now()}`;
}

function clampNumber(val: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as the verified owner to save changes.');
  }
  return uid;
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const uid = requireUid();
  const path = 'siteConfig/main';
  const digits = config.whatsappNumberRaw.replace(/\D/g, '').slice(0, 20) || BRAND_INFO.whatsappNumberRaw;

  const payload = {
    heroEyebrow: clampStr(config.heroEyebrow, 120) || DEFAULT_SITE_CONFIG.heroEyebrow,
    heroTitle: clampStr(config.heroTitle, 160) || DEFAULT_SITE_CONFIG.heroTitle,
    heroSubtitle: clampStr(config.heroSubtitle, 600) || DEFAULT_SITE_CONFIG.heroSubtitle,
    heroImageUrl: sanitizeImageRef(config.heroImageUrl, DEFAULT_SITE_CONFIG.heroImageUrl),
    heroCaptionTitle: clampStr(config.heroCaptionTitle, 120),
    heroCaptionSubtitle: clampStr(config.heroCaptionSubtitle, 160),
    heroPrimaryCtaLabel: clampStr(config.heroPrimaryCtaLabel, 60) || 'Book Consultation',
    heroPrimaryCtaTarget: sanitizeCtaTarget(config.heroPrimaryCtaTarget, 'order'),
    heroSecondaryCtaLabel: clampStr(config.heroSecondaryCtaLabel, 60) || 'Order on WhatsApp',
    heroSecondaryCtaTarget: sanitizeCtaTarget(
      config.heroSecondaryCtaTarget,
      `https://wa.me/${digits}`
    ),
    heroTertiaryCtaLabel: clampStr(config.heroTertiaryCtaLabel, 60) || 'View Gallery',
    heroTertiaryCtaTarget: sanitizeCtaTarget(config.heroTertiaryCtaTarget, 'gallery'),
    headerCtaLabel: clampStr(config.headerCtaLabel, 40) || 'Order Now',
    headerCtaTarget: sanitizeCtaTarget(config.headerCtaTarget, 'order'),
    aboutPreviewEyebrow: clampStr(config.aboutPreviewEyebrow, 80) || 'The Atelier Story',
    aboutPreviewHeading:
      clampStr(config.aboutPreviewHeading, 140) || DEFAULT_SITE_CONFIG.aboutPreviewHeading,
    aboutPreviewQuote: clampStr(config.aboutPreviewQuote, 350),
    aboutPreviewBody:
      clampStr(config.aboutPreviewBody, 800) || DEFAULT_SITE_CONFIG.aboutPreviewBody,
    aboutPreviewCtaLabel: clampStr(config.aboutPreviewCtaLabel, 60) || 'Learn More',
    aboutPreviewImageUrl: sanitizeImageRef(
      config.aboutPreviewImageUrl,
      DEFAULT_SITE_CONFIG.aboutPreviewImageUrl
    ),
    finalCtaEyebrow: clampStr(config.finalCtaEyebrow, 80) || 'Begin Your Commission',
    finalCtaHeading:
      clampStr(config.finalCtaHeading, 160) || DEFAULT_SITE_CONFIG.finalCtaHeading,
    finalCtaBody: clampStr(config.finalCtaBody, 400) || DEFAULT_SITE_CONFIG.finalCtaBody,
    finalPrimaryCtaLabel: clampStr(config.finalPrimaryCtaLabel, 60) || 'Place an Order',
    finalSecondaryCtaLabel: clampStr(config.finalSecondaryCtaLabel, 60) || 'Chat on WhatsApp',
    brandName: clampStr(config.brandName, 80) || BRAND_INFO.name,
    brandTagline: clampStr(config.brandTagline, 140) || BRAND_INFO.tagline,
    founderName: clampStr(config.founderName, 100) || BRAND_INFO.founder,
    location: clampStr(config.location, 200) || BRAND_INFO.location,
    email: clampStr(config.email, 120) || BRAND_INFO.email,
    whatsappNumberRaw: digits.length >= 7 ? digits : BRAND_INFO.whatsappNumberRaw,
    whatsappDisplay: clampStr(config.whatsappDisplay, 30) || BRAND_INFO.whatsappDisplay,
    phones: config.phones
      .map((p) => clampStr(p, 30))
      .filter(Boolean)
      .slice(0, 4),
    hours: config.hours
      .map((h) => ({
        days: clampStr(h.days, 60),
        time: clampStr(h.time, 60),
      }))
      .filter((h) => h.days)
      .slice(0, 7),
    socials: config.socials
      .map((s) => ({
        name: clampStr(s.name, 40),
        handle: clampStr(s.handle, 80),
        url: sanitizeCtaTarget(s.url, 'https://instagram.com'),
      }))
      .filter((s) => s.name)
      .slice(0, 8),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'siteConfig', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveServiceRecord(service: ServiceItem): Promise<string> {
  const uid = requireUid();
  const id = sanitizeDocId(service.id || service.slug || service.title, 'service');
  const slug = sanitizeDocId(service.slug || id, 'service');
  const path = `services/${id}`;

  const payload = {
    slug,
    title: clampStr(service.title, 120) || 'Bespoke Service',
    shortTitle: clampStr(service.shortTitle || service.title, 80) || 'Bespoke Service',
    iconName: service.iconName || 'Scissors',
    tagline: clampStr(service.tagline, 200),
    shortDescription:
      clampStr(service.shortDescription, 400) || 'Custom luxury tailoring crafted at Kesh Design.',
    overview:
      clampStr(service.overview || service.shortDescription, 1500) ||
      'Custom luxury tailoring crafted at Kesh Design.',
    imageUrl: sanitizeImageRef(service.imageUrl, BRAND_IMAGES.heroCouture),
    turnaround: clampStr(service.turnaround, 80) || '7–14 business days',
    benefits: (service.benefits || [])
      .map((b) => clampStr(b, 200))
      .filter(Boolean)
      .slice(0, 12),
    process: (service.process || [])
      .map((p) => ({
        step: clampStr(p.step, 100),
        detail: clampStr(p.detail, 300),
      }))
      .filter((p) => p.step)
      .slice(0, 8),
    faqs: (service.faqs || [])
      .map((f) => ({
        question: clampStr(f.question, 240),
        answer: clampStr(f.answer, 600),
      }))
      .filter((f) => f.question)
      .slice(0, 10),
    galleryCategories: (service.galleryCategories || ['Occasion Dresses']).slice(0, 8),
    orderServiceOption: service.orderServiceOption || 'Custom Dress',
    priceAmount: clampNumber(service.priceAmount, 0, 50_000_000, 0),
    priceMode: service.priceMode ?? 'quote-only',
    priceUnit: clampStr(service.priceUnit, 60),
    showPrice: Boolean(service.showPrice),
    sortOrder: clampNumber(service.sortOrder, 0, 9999, 100),
    isActive: service.isActive !== false,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'services', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceRecord(id: string): Promise<void> {
  requireUid();
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFabricRecord(fabric: FabricItem): Promise<string> {
  const uid = requireUid();
  const id = sanitizeDocId(fabric.id || fabric.name, 'fabric');
  const path = `fabrics/${id}`;

  const payload = {
    name: clampStr(fabric.name, 120) || 'Luxury Fabric',
    category: fabric.category || 'Ankara',
    description: clampStr(fabric.description, 600) || 'Curated luxury fabric from Kesh Design.',
    idealFor: clampStr(fabric.idealFor, 250),
    originNote: clampStr(fabric.originNote, 250),
    availability: fabric.availability || 'In Stock',
    priceGuidance: clampStr(fabric.priceGuidance, 160),
    priceAmount: clampNumber(fabric.priceAmount, 0, 50_000_000, 0),
    priceMode: fabric.priceMode ?? 'quote-only',
    priceUnit: clampStr(fabric.priceUnit, 60),
    showPrice: Boolean(fabric.showPrice),
    imageUrl: sanitizeImageRef(fabric.imageUrl, BRAND_IMAGES.fabricCollection),
    swatches: (fabric.swatches || ['#111111', '#C8A44D'])
      .map((hex) => clampStr(hex, 20))
      .filter(Boolean)
      .slice(0, 8),
    sortOrder: clampNumber(fabric.sortOrder, 0, 9999, 100),
    isActive: fabric.isActive !== false,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'fabrics', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFabricRecord(id: string): Promise<void> {
  requireUid();
  const path = `fabrics/${id}`;
  try {
    await deleteDoc(doc(db, 'fabrics', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryRecord(item: PortfolioItem): Promise<string> {
  const uid = requireUid();
  const id = sanitizeDocId(item.id || item.title, 'look');
  const path = `gallery/${id}`;

  const payload = {
    title: clampStr(item.title, 140) || 'Signature Kesh Look',
    category: item.category || 'Occasion Dresses',
    subCategory: clampStr(item.subCategory, 80) || 'Atelier Collection',
    imageUrl: sanitizeImageRef(item.imageUrl, BRAND_IMAGES.heroCouture),
    aspect: item.aspect || 'portrait',
    description: clampStr(item.description, 600),
    craftsmanshipNote: clampStr(item.craftsmanshipNote, 400),
    fabricUsed: clampStr(item.fabricUsed, 160),
    isHeroCandidate: Boolean(item.isHeroCandidate),
    isBehindTheScenes: Boolean(item.isBehindTheScenes),
    sortOrder: clampNumber(item.sortOrder, 0, 9999, 50),
    isActive: item.isActive !== false,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'gallery', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGalleryRecord(id: string): Promise<void> {
  requireUid();
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFaqRecord(faq: FaqItem): Promise<string> {
  const uid = requireUid();
  const id = sanitizeDocId(faq.id || faq.question, 'faq');
  const path = `faqs/${id}`;

  const payload = {
    category: faq.category || 'Ordering & Timing',
    question: clampStr(faq.question, 300) || 'Untitled Question',
    answer: clampStr(faq.answer, 1500) || 'Contact Kesh Design for details.',
    sortOrder: clampNumber(faq.sortOrder, 0, 9999, 100),
    isActive: faq.isActive !== false,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'faqs', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFaqRecord(id: string): Promise<void> {
  requireUid();
  const path = `faqs/${id}`;
  try {
    await deleteDoc(doc(db, 'faqs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitPublicClientOrder(
  receipt: SavedOrderReceipt,
  draft?: OrderFormState
): Promise<void> {
  const id = sanitizeDocId(`${receipt.referenceId}-${Date.now()}`, 'order');
  const path = `orders/${id}`;
  const payload = {
    referenceId: clampStr(receipt.referenceId, 40) || `KD-${Date.now()}`,
    customerName: clampStr(receipt.customerName, 120) || 'Client',
    phoneNumber: clampStr(draft?.phoneNumber ?? '', 40),
    whatsappNumber: clampStr(draft?.whatsappNumber ?? '', 40),
    email: clampStr(draft?.email ?? '', 120),
    serviceType: clampStr(receipt.serviceType, 60) || 'Custom Dress',
    occasionType: clampStr(receipt.occasionType, 100),
    eventDate: clampStr(draft?.eventDate ?? '', 40),
    budgetRange: clampStr(draft?.budgetRange ?? '', 80),
    preferredDeliveryDate: clampStr(receipt.preferredDeliveryDate, 40),
    preferredStyleCategory: clampStr(draft?.preferredStyleCategory ?? '', 60),
    deliveryMethod: receipt.deliveryMethod === 'home-delivery' ? 'home-delivery' : 'studio-pickup',
    deliverySummary: clampStr(receipt.deliverySummary, 500) || 'To be confirmed',
    fabricSummary: clampStr(receipt.fabricSummary, 500) || 'To be confirmed',
    measurementSummary: clampStr(receipt.measurementSummary, 1200) || 'To be confirmed',
    styleNotes: clampStr(draft?.styleNotes ?? '', 1500),
    selectedStylesCount: clampNumber(receipt.selectedStylesCount, 0, 50, 0),
    uploadedFilesCount: clampNumber(receipt.uploadedFilesCount, 0, 20, 0),
    whatsappText: clampStr(receipt.whatsappText, 4000) || 'Bespoke order request',
    status: 'new',
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateClientOrderInbox(
  id: string,
  status: OrderStatus,
  adminNotes: string
): Promise<void> {
  requireUid();
  const path = `orders/${id}`;
  try {
    await updateDoc(doc(db, 'orders', id), {
      status,
      adminNotes: clampStr(adminNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClientOrderInbox(id: string): Promise<void> {
  requireUid();
  const path = `orders/${id}`;
  try {
    await deleteDoc(doc(db, 'orders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitPublicContactInquiry(entry: {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = sanitizeDocId(entry.id || `inq-${Date.now()}`, 'inq');
  const path = `inquiries/${id}`;
  const payload = {
    name: clampStr(entry.name, 120) || 'Visitor',
    email: clampStr(entry.email, 120) || 'no-reply@keshdesign.ng',
    phone: clampStr(entry.phone, 40),
    subject: clampStr(entry.subject, 120) || 'General Inquiry',
    message: clampStr(entry.message, 2500) || 'Inquiry submitted',
    status: 'new',
    adminNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateContactInquiryInbox(
  id: string,
  status: InquiryStatus,
  adminNotes: string
): Promise<void> {
  requireUid();
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      adminNotes: clampStr(adminNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactInquiryInbox(id: string): Promise<void> {
  requireUid();
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
