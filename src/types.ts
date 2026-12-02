export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'fabrics'
  | 'gallery'
  | 'order'
  | 'faqs'
  | 'contact'
  | 'backend';

export type PriceDisplayMode = 'fixed' | 'starting-from' | 'quote-only';

export type GalleryCategory =
  | 'All'
  | 'Corporate Wear'
  | 'Native Wear'
  | 'Ankara'
  | 'Lace'
  | 'Bridal Wear'
  | 'Occasion Dresses'
  | 'Ready-to-Wear'
  | 'Fabric Collections';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  subCategory?: string;
  imageUrl: string;
  aspect: 'portrait' | 'landscape' | 'tall';
  description: string;
  craftsmanshipNote: string;
  fabricUsed: string;
  source: 'curated' | 'drive' | 'cms';
  driveFileId?: string;
  driveWebViewLink?: string;
  isHeroCandidate?: boolean;
  isBehindTheScenes?: boolean;
  sortOrder?: number;
  isActive?: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  iconName:
    | 'Scissors'
    | 'Briefcase'
    | 'Crown'
    | 'Heart'
    | 'Sparkles'
    | 'Compass'
    | 'Ruler'
    | 'Layers';
  tagline: string;
  shortDescription: string;
  overview: string;
  imageUrl: string;
  turnaround: string;
  benefits: string[];
  process: { step: string; detail: string }[];
  faqs: { question: string; answer: string }[];
  galleryCategories: Exclude<GalleryCategory, 'All'>[];
  orderServiceOption: OrderServiceType;
  priceAmount?: number;
  priceMode?: PriceDisplayMode;
  priceUnit?: string;
  showPrice?: boolean;
  sortOrder?: number;
  isActive?: boolean;
}

export interface FabricItem {
  id: string;
  name: string;
  category:
    | 'Ankara'
    | 'Lace'
    | 'Satin'
    | 'Silk'
    | 'Chiffon'
    | 'Crepe'
    | 'Aso-Oke'
    | 'Bridal Fabrics';
  description: string;
  idealFor: string;
  originNote: string;
  availability: 'In Stock' | 'Limited Edition' | 'Curated to Order';
  priceGuidance: string;
  imageUrl: string;
  swatches: string[];
  priceAmount?: number;
  priceMode?: PriceDisplayMode;
  priceUnit?: string;
  showPrice?: boolean;
  sortOrder?: number;
  isActive?: boolean;
}

export interface FaqItem {
  id: string;
  category: 'Ordering & Timing' | 'Fabrics & Sourcing' | 'Measurements & Fit' | 'Delivery & Nationwide';
  question: string;
  answer: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface BusinessHourRow {
  days: string;
  time: string;
}

export interface SocialLinkItem {
  name: string;
  handle: string;
  url: string;
}

export interface SiteConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroCaptionTitle: string;
  heroCaptionSubtitle: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaTarget: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaTarget: string;
  heroTertiaryCtaLabel: string;
  heroTertiaryCtaTarget: string;
  headerCtaLabel: string;
  headerCtaTarget: string;
  aboutPreviewEyebrow: string;
  aboutPreviewHeading: string;
  aboutPreviewQuote: string;
  aboutPreviewBody: string;
  aboutPreviewCtaLabel: string;
  aboutPreviewImageUrl: string;
  finalCtaEyebrow: string;
  finalCtaHeading: string;
  finalCtaBody: string;
  finalPrimaryCtaLabel: string;
  finalSecondaryCtaLabel: string;
  brandName: string;
  brandTagline: string;
  founderName: string;
  location: string;
  email: string;
  whatsappNumberRaw: string;
  whatsappDisplay: string;
  phones: string[];
  hours: BusinessHourRow[];
  socials: SocialLinkItem[];
}

export type OrderStatus = 'new' | 'reviewing' | 'in-progress' | 'ready' | 'completed';
export type InquiryStatus = 'new' | 'replied' | 'archived';

export interface ClientOrderRecord {
  id: string;
  referenceId: string;
  customerName: string;
  phoneNumber: string;
  whatsappNumber: string;
  email: string;
  serviceType: string;
  occasionType: string;
  eventDate: string;
  budgetRange: string;
  preferredDeliveryDate: string;
  preferredStyleCategory: string;
  deliveryMethod: 'studio-pickup' | 'home-delivery';
  deliverySummary: string;
  fabricSummary: string;
  measurementSummary: string;
  styleNotes: string;
  selectedStylesCount: number;
  uploadedFilesCount: number;
  whatsappText: string;
  status: OrderStatus;
  adminNotes: string;
  createdAtLabel: string;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAtLabel: string;
}

export type OrderServiceType =
  | 'Custom Dress'
  | 'Corporate Wear'
  | 'Traditional Wear'
  | 'Bridal Wear'
  | 'Occasion Wear'
  | 'Fabric Purchase'
  | 'Alteration Service';

export type StyleCategoryOption =
  | 'Corporate Wear'
  | 'Ankara Style'
  | 'Lace Style'
  | 'Native Wear'
  | 'Bridal Wear'
  | 'Reception Dress'
  | 'Birthday Outfit'
  | 'Church Wear'
  | 'Casual Chic'
  | 'Custom Design';

export interface MeasurementFields {
  bust: string;
  underBust: string;
  bustSpan: string;
  waist: string;
  hips: string;
  shoulder: string;
  shoulderToBust: string;
  shoulderToWaist: string;
  shoulderToKnee: string;
  shoulderToFloor: string;
  sleeveLength: string;
  armCircumference: string;
  armhole: string;
  neckSize: string;
  thighCircumference: string;
  height: string;
}

export interface UploadedReference {
  id: string;
  name: string;
  type: string;
  size: number;
  previewUrl?: string;
}

export interface OrderFormState {
  // Customer Info
  fullName: string;
  phoneNumber: string;
  whatsappNumber: string;
  email: string;
  deliveryAddress: string;
  city: string;
  state: string;
  country: string;

  // Order Info
  serviceType: OrderServiceType;
  occasionType: string;
  eventDate: string;
  budgetRange: string;
  preferredDeliveryDate: string;

  // Style Selection
  preferredStyleCategory: StyleCategoryOption;
  selectedGalleryIds: string[];
  styleNotes: string;

  // Measurements
  needMeasurementAssistance: boolean;
  measurements: MeasurementFields;

  // Fabric Requirements
  fabricOption: 'have-fabric' | 'supply-fabric';
  fabricType: string;
  colorPreference: string;
  fabricBudget: string;
  fabricNotes: string;

  // Delivery
  deliveryMethod: 'studio-pickup' | 'home-delivery';
  recipientName: string;
  recipientPhone: string;
  deliveryFullAddress: string;
  deliveryState: string;
  landmark: string;
}

export interface SavedOrderReceipt {
  referenceId: string;
  createdAt: string;
  customerName: string;
  serviceType: OrderServiceType;
  occasionType: string;
  preferredDeliveryDate: string;
  deliveryMethod: 'studio-pickup' | 'home-delivery';
  deliverySummary: string;
  fabricSummary: string;
  measurementSummary: string;
  selectedStylesCount: number;
  uploadedFilesCount: number;
  whatsappText: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export interface OrderPrefill {
  serviceType?: OrderServiceType;
  styleCategory?: StyleCategoryOption;
  galleryItemId?: string;
  fabricOption?: 'have-fabric' | 'supply-fabric';
  fabricType?: string;
  styleNotes?: string;
}
