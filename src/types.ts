export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'fabrics'
  | 'gallery'
  | 'order'
  | 'faqs'
  | 'contact';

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
  source: 'curated' | 'drive';
  driveFileId?: string;
  driveWebViewLink?: string;
  isHeroCandidate?: boolean;
  isBehindTheScenes?: boolean;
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
}

export interface FaqItem {
  id: string;
  category: 'Ordering & Timing' | 'Fabrics & Sourcing' | 'Measurements & Fit' | 'Delivery & Nationwide';
  question: string;
  answer: string;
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
