import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where, type Timestamp } from 'firebase/firestore';
import {
  BRAND_INFO,
  CURATED_PORTFOLIO_ITEMS,
  FABRIC_STORE_ITEMS,
  FAQ_ITEMS,
  INITIAL_ORDER_STATE,
  REAL_BRAND_PHOTOS,
  SERVICES_DATA,
} from '../data/keshData';
import {
  DEFAULT_SITE_CONFIG,
  submitPublicClientOrder,
  submitPublicContactInquiry,
} from '../services/cmsService';
import {
  auth,
  db,
  isAuthorizedOwnerEmail,
} from '../services/firebase';
import {
  buildPortfolioItemsFromDriveFiles,
  extractDriveFolderId,
  fetchKeshDriveAssets,
  getDriveAccessToken,
  getDriveFolderMetadata,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  type DriveFileRecord,
} from '../services/googleDrive';
import type {
  ClientOrderRecord,
  ContactInquiryRecord,
  ContactSubmission,
  FabricItem,
  FaqItem,
  GalleryCategory,
  InquiryStatus,
  OrderFormState,
  OrderPrefill,
  OrderStatus,
  PageRoute,
  PortfolioItem,
  SavedOrderReceipt,
  ServiceItem,
  SiteConfig,
} from '../types';

const STORAGE_KEYS = {
  savedLooks: 'kesh_saved_inspirations_v1',
  orderDraft: 'kesh_order_draft_v1',
  orderReceipts: 'kesh_order_receipts_v1',
  contactMessages: 'kesh_contact_messages_v1',
  newsletterEmails: 'kesh_newsletter_emails_v1',
  driveFolderConfig: 'kesh_drive_folder_config_v1',
} as const;

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'Kesh Design | Tailored Elegance for Every Woman',
  about: 'About Kesh Design | Founded by Keshinro Funbi Adunni',
  services: 'Bespoke Tailoring Services | Kesh Design Ibadan',
  fabrics: 'Premium Fabric Store | Kesh Design Nigeria',
  gallery: 'Portfolio Gallery & Style Inspiration | Kesh Design',
  order: 'Place Your Bespoke Order | Kesh Design',
  faqs: 'Frequently Asked Questions | Kesh Design',
  contact: 'Contact Kesh Design Atelier | Ibadan, Nigeria',
  backend: 'Kesh Design | Atelier Backend CMS',
};

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'fabrics',
  'gallery',
  'order',
  'faqs',
  'contact',
  'backend',
];

function parseCurrentRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';

  const pathname = window.location.pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  if (pathname === 'backend' || pathname.startsWith('backend/')) {
    return 'backend';
  }

  const hashRoute = window.location.hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .toLowerCase();

  if (VALID_ROUTES.includes(hashRoute as PageRoute)) {
    return hashRoute as PageRoute;
  }

  if (VALID_ROUTES.includes(pathname as PageRoute)) {
    return pathname as PageRoute;
  }

  return 'home';
}

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatFirestoreTimestamp(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Just now';
}

interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'info' | 'error';
}

interface StoredFolderConfig {
  folderId: string;
  folderName: string;
}

interface StoreContextValue {
  route: PageRoute;
  navigate: (nextRoute: PageRoute) => void;
  navigateTarget: (target: string) => void;
  activeGalleryCategory: GalleryCategory;
  setActiveGalleryCategory: (cat: GalleryCategory) => void;
  openGalleryCategory: (cat: GalleryCategory) => void;

  // Owner Auth State
  ownerUser: User | null;
  isAuthReady: boolean;
  isVerifiedOwner: boolean;
  refreshOwnerAuth: () => Promise<void>;

  // Live CMS Storefront Data
  siteConfig: SiteConfig;
  services: ServiceItem[];
  adminServices: ServiceItem[];
  cmsServiceIds: Set<string>;
  fabrics: FabricItem[];
  adminFabrics: FabricItem[];
  cmsFabricIds: Set<string>;
  faqs: FaqItem[];
  adminFaqs: FaqItem[];
  cmsFaqIds: Set<string>;
  allPortfolioItems: PortfolioItem[];
  adminGalleryItems: PortfolioItem[];
  cmsGalleryIds: Set<string>;
  cmsOrders: ClientOrderRecord[];
  cmsInquiries: ContactInquiryRecord[];
  isLoadingInbox: boolean;

  // Derived Showcase Visuals
  heroImageUrl: string;
  behindTheScenesImages: string[];

  // Legacy Drive hooks (kept internal for compatibility)
  driveAssets: PortfolioItem[];
  driveUser: User | null;
  activeDriveFolderId: string;
  activeDriveFolderName: string;
  activeDriveFolderUrl: string;
  isDriveConnected: boolean;
  isConnectingDrive: boolean;
  isLoadingDrive: boolean;
  driveError: string | null;
  lastDriveSync: string | null;
  connectAndSyncDrive: () => Promise<void>;
  switchDriveAccount: () => Promise<void>;
  refreshDriveAssets: () => Promise<void>;
  setDriveFolderAndSync: (folderInput: string, folderName?: string) => Promise<void>;
  applyPickedDriveFiles: (
    files: DriveFileRecord[],
    folderId: string,
    folderName: string,
    categoryOverrides?: Record<string, Exclude<GalleryCategory, 'All'>>
  ) => Promise<void>;
  resetToDefaultDriveFolder: () => Promise<void>;
  disconnectDrive: () => Promise<void>;

  // Saved Inspirations
  savedIds: string[];
  toggleSavedLook: (id: string, title?: string) => void;
  isLookSaved: (id: string) => boolean;

  // Order Draft, Prefill & Receipts
  orderDraft: OrderFormState;
  setOrderDraft: React.Dispatch<React.SetStateAction<OrderFormState>>;
  resetOrderDraft: () => void;
  startOrderWithPrefill: (prefill: OrderPrefill) => void;
  orderReceipts: SavedOrderReceipt[];
  saveOrderReceipt: (receipt: SavedOrderReceipt, draftSnapshot?: OrderFormState) => void;

  // Contact & Newsletter
  contactSubmissions: ContactSubmission[];
  saveContactSubmission: (entry: ContactSubmission) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };

  // Toasts
  toasts: ToastMessage[];
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>(() => parseCurrentRoute());
  const [activeGalleryCategory, setActiveGalleryCategory] = useState<GalleryCategory>('All');

  // Firebase Auth state for Owner Backend
  const [ownerUser, setOwnerUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Live Firestore CMS slices
  const [cmsSiteConfig, setCmsSiteConfig] = useState<Partial<SiteConfig> | null>(null);
  const [cmsPublicServices, setCmsPublicServices] = useState<ServiceItem[]>([]);
  const [cmsAdminServices, setCmsAdminServices] = useState<ServiceItem[]>([]);
  const [cmsPublicFabrics, setCmsPublicFabrics] = useState<FabricItem[]>([]);
  const [cmsAdminFabrics, setCmsAdminFabrics] = useState<FabricItem[]>([]);
  const [cmsPublicGallery, setCmsPublicGallery] = useState<PortfolioItem[]>([]);
  const [cmsAdminGallery, setCmsAdminGallery] = useState<PortfolioItem[]>([]);
  const [cmsPublicFaqs, setCmsPublicFaqs] = useState<FaqItem[]>([]);
  const [cmsAdminFaqs, setCmsAdminFaqs] = useState<FaqItem[]>([]);
  const [cmsOrders, setCmsOrders] = useState<ClientOrderRecord[]>([]);
  const [cmsInquiries, setCmsInquiries] = useState<ContactInquiryRecord[]>([]);
  const [isLoadingInbox, setIsLoadingInbox] = useState(false);

  // Legacy Drive state
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveAssets, setDriveAssets] = useState<PortfolioItem[]>([]);
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [lastDriveSync, setLastDriveSync] = useState<string | null>(null);

  const [folderConfig, setFolderConfig] = useState<StoredFolderConfig>(() =>
    readLocalStorage<StoredFolderConfig>(STORAGE_KEYS.driveFolderConfig, {
      folderId: BRAND_INFO.driveFolderId,
      folderName: 'Kesh Design Brand Archive',
    })
  );

  const blobUrlsRef = useRef<string[]>([]);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.savedLooks, [])
  );

  const [orderDraft, setOrderDraft] = useState<OrderFormState>(() => {
    const saved = readLocalStorage<Partial<OrderFormState>>(STORAGE_KEYS.orderDraft, {});
    return {
      ...INITIAL_ORDER_STATE,
      ...saved,
      measurements: {
        ...INITIAL_ORDER_STATE.measurements,
        ...(saved.measurements ?? {}),
      },
    };
  });

  const [orderReceipts, setOrderReceipts] = useState<SavedOrderReceipt[]>(() =>
    readLocalStorage<SavedOrderReceipt[]>(STORAGE_KEYS.orderReceipts, [])
  );

  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmission[]>(() =>
    readLocalStorage<ContactSubmission[]>(STORAGE_KEYS.contactMessages, [])
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setOwnerUser(user);
      setIsAuthReady(true);
      if (!user) {
        setDriveUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const refreshOwnerAuth = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setOwnerUser({ ...auth.currentUser } as User);
  }, []);

  const isVerifiedOwner = useMemo(() => {
    return Boolean(
      ownerUser &&
        ownerUser.emailVerified &&
        isAuthorizedOwnerEmail(ownerUser.email)
    );
  }, [ownerUser]);

  // Public Firestore CMS real-time listeners (read-only storefront catalog & siteConfig)
  useEffect(() => {
    const unsubSite = onSnapshot(
      doc(db, 'siteConfig', 'main'),
      (snap) => {
        if (snap.exists()) {
          setCmsSiteConfig(snap.data() as Partial<SiteConfig>);
        } else {
          setCmsSiteConfig(null);
        }
      },
      (err) => {
        console.warn('SiteConfig listener fallback to defaults:', err.message);
      }
    );

    const unsubServices = onSnapshot(
      query(collection(db, 'services'), where('isActive', '==', true)),
      (snap) => {
        const rows: ServiceItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            slug: String(data.slug || d.id),
            title: String(data.title || ''),
            shortTitle: String(data.shortTitle || data.title || ''),
            iconName: (data.iconName as ServiceItem['iconName']) || 'Scissors',
            tagline: String(data.tagline || ''),
            shortDescription: String(data.shortDescription || ''),
            overview: String(data.overview || ''),
            imageUrl: String(data.imageUrl || ''),
            turnaround: String(data.turnaround || ''),
            benefits: Array.isArray(data.benefits) ? data.benefits : [],
            process: Array.isArray(data.process) ? data.process : [],
            faqs: Array.isArray(data.faqs) ? data.faqs : [],
            galleryCategories: Array.isArray(data.galleryCategories)
              ? data.galleryCategories
              : ['Occasion Dresses'],
            orderServiceOption:
              (data.orderServiceOption as ServiceItem['orderServiceOption']) || 'Custom Dress',
            priceAmount: typeof data.priceAmount === 'number' ? data.priceAmount : 0,
            priceMode: (data.priceMode as ServiceItem['priceMode']) || 'quote-only',
            priceUnit: String(data.priceUnit || ''),
            showPrice: Boolean(data.showPrice),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
            isActive: data.isActive !== false,
          };
        });
        setCmsPublicServices(rows);
      },
      (err) => {
        console.warn('Services listener fallback to defaults:', err.message);
      }
    );

    const unsubFabrics = onSnapshot(
      query(collection(db, 'fabrics'), where('isActive', '==', true)),
      (snap) => {
        const rows: FabricItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            category: (data.category as FabricItem['category']) || 'Ankara',
            description: String(data.description || ''),
            idealFor: String(data.idealFor || ''),
            originNote: String(data.originNote || ''),
            availability: (data.availability as FabricItem['availability']) || 'In Stock',
            priceGuidance: String(data.priceGuidance || ''),
            imageUrl: String(data.imageUrl || ''),
            swatches: Array.isArray(data.swatches) ? data.swatches : ['#111111', '#C8A44D'],
            priceAmount: typeof data.priceAmount === 'number' ? data.priceAmount : 0,
            priceMode: (data.priceMode as FabricItem['priceMode']) || 'quote-only',
            priceUnit: String(data.priceUnit || ''),
            showPrice: Boolean(data.showPrice),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
            isActive: data.isActive !== false,
          };
        });
        setCmsPublicFabrics(rows);
      },
      (err) => {
        console.warn('Fabrics listener fallback to defaults:', err.message);
      }
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), where('isActive', '==', true)),
      (snap) => {
        const rows: PortfolioItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: (data.category as PortfolioItem['category']) || 'Occasion Dresses',
            subCategory: String(data.subCategory || 'Atelier Collection'),
            imageUrl: String(data.imageUrl || ''),
            aspect: (data.aspect as PortfolioItem['aspect']) || 'portrait',
            description: String(data.description || ''),
            craftsmanshipNote: String(data.craftsmanshipNote || ''),
            fabricUsed: String(data.fabricUsed || ''),
            source: 'cms',
            isHeroCandidate: Boolean(data.isHeroCandidate),
            isBehindTheScenes: Boolean(data.isBehindTheScenes),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 50,
            isActive: data.isActive !== false,
          };
        });
        setCmsPublicGallery(rows);
      },
      (err) => {
        console.warn('Gallery listener fallback to defaults:', err.message);
      }
    );

    const unsubFaqs = onSnapshot(
      query(collection(db, 'faqs'), where('isActive', '==', true)),
      (snap) => {
        const rows: FaqItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            category: (data.category as FaqItem['category']) || 'Ordering & Timing',
            question: String(data.question || ''),
            answer: String(data.answer || ''),
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
            isActive: data.isActive !== false,
          };
        });
        setCmsPublicFaqs(rows);
      },
      (err) => {
        console.warn('FAQs listener fallback to defaults:', err.message);
      }
    );

    return () => {
      unsubSite();
      unsubServices();
      unsubFabrics();
      unsubGallery();
      unsubFaqs();
    };
  }, []);

  // Private Owner listeners: attached ONLY when auth is ready AND owner is verified
  useEffect(() => {
    if (!isAuthReady || !isVerifiedOwner) {
      setCmsOrders([]);
      setCmsInquiries([]);
      setCmsAdminServices([]);
      setCmsAdminFabrics([]);
      setCmsAdminGallery([]);
      setCmsAdminFaqs([]);
      setIsLoadingInbox(false);
      return;
    }

    setIsLoadingInbox(true);

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snap) => {
        const rows: ClientOrderRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const rawMs =
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : 0;
            return {
              _ms: rawMs,
              id: d.id,
              referenceId: String(data.referenceId || d.id),
              customerName: String(data.customerName || ''),
              phoneNumber: String(data.phoneNumber || ''),
              whatsappNumber: String(data.whatsappNumber || ''),
              email: String(data.email || ''),
              serviceType: String(data.serviceType || ''),
              occasionType: String(data.occasionType || ''),
              eventDate: String(data.eventDate || ''),
              budgetRange: String(data.budgetRange || ''),
              preferredDeliveryDate: String(data.preferredDeliveryDate || ''),
              preferredStyleCategory: String(data.preferredStyleCategory || ''),
              deliveryMethod: (data.deliveryMethod === 'home-delivery'
                ? 'home-delivery'
                : 'studio-pickup') as ClientOrderRecord['deliveryMethod'],
              deliverySummary: String(data.deliverySummary || ''),
              fabricSummary: String(data.fabricSummary || ''),
              measurementSummary: String(data.measurementSummary || ''),
              styleNotes: String(data.styleNotes || ''),
              selectedStylesCount: Number(data.selectedStylesCount || 0),
              uploadedFilesCount: Number(data.uploadedFilesCount || 0),
              whatsappText: String(data.whatsappText || ''),
              status: (data.status as OrderStatus) || 'new',
              adminNotes: String(data.adminNotes || ''),
              createdAtLabel: formatFirestoreTimestamp(data.createdAt),
            };
          })
          .sort((a, b) => b._ms - a._ms)
          .map(({ _ms: _ignored, ...rest }) => rest);
        setCmsOrders(rows);
        setIsLoadingInbox(false);
      },
      (err) => {
        console.error('Orders inbox listener error:', err);
        setIsLoadingInbox(false);
      }
    );

    const unsubInquiries = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        const rows: ContactInquiryRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const rawMs =
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : 0;
            return {
              _ms: rawMs,
              id: d.id,
              name: String(data.name || ''),
              email: String(data.email || ''),
              phone: String(data.phone || ''),
              subject: String(data.subject || ''),
              message: String(data.message || ''),
              status: (data.status as InquiryStatus) || 'new',
              adminNotes: String(data.adminNotes || ''),
              createdAtLabel: formatFirestoreTimestamp(data.createdAt),
            };
          })
          .sort((a, b) => b._ms - a._ms)
          .map(({ _ms: _ignored, ...rest }) => rest);
        setCmsInquiries(rows);
      },
      (err) => {
        console.error('Inquiries inbox listener error:', err);
      }
    );

    const unsubAdminServices = onSnapshot(
      collection(db, 'services'),
      (snap) => {
        setCmsAdminServices(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              slug: String(data.slug || d.id),
              title: String(data.title || ''),
              shortTitle: String(data.shortTitle || data.title || ''),
              iconName: (data.iconName as ServiceItem['iconName']) || 'Scissors',
              tagline: String(data.tagline || ''),
              shortDescription: String(data.shortDescription || ''),
              overview: String(data.overview || ''),
              imageUrl: String(data.imageUrl || ''),
              turnaround: String(data.turnaround || ''),
              benefits: Array.isArray(data.benefits) ? data.benefits : [],
              process: Array.isArray(data.process) ? data.process : [],
              faqs: Array.isArray(data.faqs) ? data.faqs : [],
              galleryCategories: Array.isArray(data.galleryCategories)
                ? data.galleryCategories
                : ['Occasion Dresses'],
              orderServiceOption:
                (data.orderServiceOption as ServiceItem['orderServiceOption']) || 'Custom Dress',
              priceAmount: typeof data.priceAmount === 'number' ? data.priceAmount : 0,
              priceMode: (data.priceMode as ServiceItem['priceMode']) || 'quote-only',
              priceUnit: String(data.priceUnit || ''),
              showPrice: Boolean(data.showPrice),
              sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
              isActive: data.isActive !== false,
            };
          })
        );
      },
      (err) => console.error('Admin services listener error:', err)
    );

    const unsubAdminFabrics = onSnapshot(
      collection(db, 'fabrics'),
      (snap) => {
        setCmsAdminFabrics(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              category: (data.category as FabricItem['category']) || 'Ankara',
              description: String(data.description || ''),
              idealFor: String(data.idealFor || ''),
              originNote: String(data.originNote || ''),
              availability: (data.availability as FabricItem['availability']) || 'In Stock',
              priceGuidance: String(data.priceGuidance || ''),
              imageUrl: String(data.imageUrl || ''),
              swatches: Array.isArray(data.swatches) ? data.swatches : ['#111111', '#C8A44D'],
              priceAmount: typeof data.priceAmount === 'number' ? data.priceAmount : 0,
              priceMode: (data.priceMode as FabricItem['priceMode']) || 'quote-only',
              priceUnit: String(data.priceUnit || ''),
              showPrice: Boolean(data.showPrice),
              sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
              isActive: data.isActive !== false,
            };
          })
        );
      },
      (err) => console.error('Admin fabrics listener error:', err)
    );

    const unsubAdminGallery = onSnapshot(
      collection(db, 'gallery'),
      (snap) => {
        setCmsAdminGallery(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              category: (data.category as PortfolioItem['category']) || 'Occasion Dresses',
              subCategory: String(data.subCategory || 'Atelier Collection'),
              imageUrl: String(data.imageUrl || ''),
              aspect: (data.aspect as PortfolioItem['aspect']) || 'portrait',
              description: String(data.description || ''),
              craftsmanshipNote: String(data.craftsmanshipNote || ''),
              fabricUsed: String(data.fabricUsed || ''),
              source: 'cms',
              isHeroCandidate: Boolean(data.isHeroCandidate),
              isBehindTheScenes: Boolean(data.isBehindTheScenes),
              sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 50,
              isActive: data.isActive !== false,
            };
          })
        );
      },
      (err) => console.error('Admin gallery listener error:', err)
    );

    const unsubAdminFaqs = onSnapshot(
      collection(db, 'faqs'),
      (snap) => {
        setCmsAdminFaqs(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              category: (data.category as FaqItem['category']) || 'Ordering & Timing',
              question: String(data.question || ''),
              answer: String(data.answer || ''),
              sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
              isActive: data.isActive !== false,
            };
          })
        );
      },
      (err) => console.error('Admin FAQs listener error:', err)
    );

    return () => {
      unsubOrders();
      unsubInquiries();
      unsubAdminServices();
      unsubAdminFabrics();
      unsubAdminGallery();
      unsubAdminFaqs();
    };
  }, [isAuthReady, isVerifiedOwner]);

  // Merge Firestore CMS slices smoothly over curated Kesh Design defaults
  const siteConfig: SiteConfig = useMemo(() => {
    if (!cmsSiteConfig) return DEFAULT_SITE_CONFIG;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...cmsSiteConfig,
      phones:
        Array.isArray(cmsSiteConfig.phones) && cmsSiteConfig.phones.length > 0
          ? cmsSiteConfig.phones
          : DEFAULT_SITE_CONFIG.phones,
      hours:
        Array.isArray(cmsSiteConfig.hours) && cmsSiteConfig.hours.length > 0
          ? cmsSiteConfig.hours
          : DEFAULT_SITE_CONFIG.hours,
      socials:
        Array.isArray(cmsSiteConfig.socials) && cmsSiteConfig.socials.length > 0
          ? cmsSiteConfig.socials
          : DEFAULT_SITE_CONFIG.socials,
    };
  }, [cmsSiteConfig]);

  const mergeById = useCallback(
    <T extends { id: string; sortOrder?: number }>(defaults: T[], overrides: T[]): T[] => {
      const overrideMap = new Map<string, T>(overrides.map((item) => [item.id, item]));
      const mergedDefaults = defaults.map((def, idx) => {
        const hit = overrideMap.get(def.id);
        if (hit) {
          overrideMap.delete(def.id);
          return hit;
        }
        return { ...def, sortOrder: def.sortOrder ?? (idx + 1) * 10 };
      });
      const added = Array.from(overrideMap.values());
      return [...added, ...mergedDefaults].sort(
        (a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100)
      );
    },
    []
  );

  const services = useMemo(
    () => mergeById(SERVICES_DATA, cmsPublicServices),
    [mergeById, cmsPublicServices]
  );

  const adminServices = useMemo(
    () => mergeById(SERVICES_DATA, cmsAdminServices),
    [mergeById, cmsAdminServices]
  );

  const cmsServiceIds = useMemo(
    () => new Set(cmsAdminServices.map((s) => s.id)),
    [cmsAdminServices]
  );

  const fabrics = useMemo(
    () => mergeById(FABRIC_STORE_ITEMS, cmsPublicFabrics),
    [mergeById, cmsPublicFabrics]
  );

  const adminFabrics = useMemo(
    () => mergeById(FABRIC_STORE_ITEMS, cmsAdminFabrics),
    [mergeById, cmsAdminFabrics]
  );

  const cmsFabricIds = useMemo(
    () => new Set(cmsAdminFabrics.map((f) => f.id)),
    [cmsAdminFabrics]
  );

  const faqs = useMemo(
    () => mergeById(FAQ_ITEMS, cmsPublicFaqs),
    [mergeById, cmsPublicFaqs]
  );

  const adminFaqs = useMemo(
    () => mergeById(FAQ_ITEMS, cmsAdminFaqs),
    [mergeById, cmsAdminFaqs]
  );

  const cmsFaqIds = useMemo(
    () => new Set(cmsAdminFaqs.map((f) => f.id)),
    [cmsAdminFaqs]
  );

  const mergedPublicGallery = useMemo(
    () => mergeById(CURATED_PORTFOLIO_ITEMS, cmsPublicGallery),
    [mergeById, cmsPublicGallery]
  );

  const adminGalleryItems = useMemo(
    () => mergeById(CURATED_PORTFOLIO_ITEMS, cmsAdminGallery),
    [mergeById, cmsAdminGallery]
  );

  const cmsGalleryIds = useMemo(
    () => new Set(cmsAdminGallery.map((g) => g.id)),
    [cmsAdminGallery]
  );

  // Sync URL pathname (/backend) and hash routing + document title
  useEffect(() => {
    document.title = PAGE_TITLES[route];
    if (route === 'backend') {
      if (window.location.pathname !== '/backend') {
        window.history.replaceState(null, '', '/backend');
      }
      return;
    }

    const targetHash = route === 'home' ? '#/' : `#/${route}`;
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', `/${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [route]);

  useEffect(() => {
    const syncFromLocation = () => {
      setRoute(parseCurrentRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    if (nextRoute === 'backend') {
      if (window.location.pathname !== '/backend') {
        window.history.pushState(null, '', '/backend');
      }
    } else {
      const targetHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
      if (window.location.pathname !== '/') {
        window.history.pushState(null, '', `/${targetHash}`);
      } else {
        window.history.pushState(null, '', targetHash);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateTarget = useCallback(
    (target: string) => {
      const clean = target.trim();
      if (VALID_ROUTES.includes(clean as PageRoute)) {
        navigate(clean as PageRoute);
        return;
      }
      if (
        clean.startsWith('https://') ||
        clean.startsWith('mailto:') ||
        clean.startsWith('tel:')
      ) {
        const anchor = document.createElement('a');
        anchor.href = clean;
        if (clean.startsWith('https://')) {
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }
        anchor.click();
      }
    },
    [navigate]
  );

  const openGalleryCategory = useCallback(
    (cat: GalleryCategory) => {
      setActiveGalleryCategory(cat);
      navigate('gallery');
    },
    [navigate]
  );

  // Persist local storage slices safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.driveFolderConfig, JSON.stringify(folderConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [folderConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.savedLooks, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orderDraft, JSON.stringify(orderDraft));
    } catch {
      // Ignore storage quota errors
    }
  }, [orderDraft]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orderReceipts, JSON.stringify(orderReceipts));
    } catch {
      // Ignore storage quota errors
    }
  }, [orderReceipts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.contactMessages,
        JSON.stringify(contactSubmissions)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [contactSubmissions]);

  const revokePreviousBlobUrls = useCallback(() => {
    blobUrlsRef.current.forEach((url) => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    blobUrlsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      revokePreviousBlobUrls();
    };
  }, [revokePreviousBlobUrls]);

  const commitDriveItems = useCallback(
    (items: PortfolioItem[], label: string) => {
      revokePreviousBlobUrls();
      blobUrlsRef.current = items
        .map((item) => item.imageUrl)
        .filter((url) => url.startsWith('blob:'));
      setDriveAssets(items);
      setLastDriveSync(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      if (items.length > 0) {
        showToast(
          `Loaded ${items.length} photo${items.length === 1 ? '' : 's'} from "${label}".`
        );
      } else {
        showToast(
          `Connected to "${label}", but no image files were found inside.`,
          'info'
        );
      }
    },
    [revokePreviousBlobUrls, showToast]
  );

  const loadDriveFolderWithToken = useCallback(
    async (accessToken: string, targetFolderId: string, targetFolderName?: string) => {
      setIsLoadingDrive(true);
      setDriveError(null);
      try {
        let resolvedName = targetFolderName;
        if (!resolvedName) {
          try {
            const meta = await getDriveFolderMetadata(targetFolderId, accessToken);
            resolvedName = meta.name || 'Google Drive Folder';
          } catch {
            resolvedName = 'Google Drive Folder';
          }
        }
        const items = await fetchKeshDriveAssets(accessToken, targetFolderId);
        setFolderConfig({ folderId: targetFolderId, folderName: resolvedName });
        commitDriveItems(items, resolvedName);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to load Google Drive brand library.';
        setDriveError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsLoadingDrive(false);
      }
    },
    [commitDriveItems, showToast]
  );

  const connectAndSyncDrive = useCallback(async () => {
    setIsConnectingDrive(true);
    setDriveError(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive(false);
      setDriveUser(user);
      await loadDriveFolderWithToken(
        accessToken,
        folderConfig.folderId,
        folderConfig.folderName
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google Sign-In was canceled or could not complete.';
      setDriveError(msg);
    } finally {
      setIsConnectingDrive(false);
    }
  }, [folderConfig.folderId, folderConfig.folderName, loadDriveFolderWithToken]);

  const switchDriveAccount = useCallback(async () => {
    setIsConnectingDrive(true);
    setDriveError(null);
    try {
      const { user } = await signInWithGoogleDrive(true);
      setDriveUser(user);
      revokePreviousBlobUrls();
      setDriveAssets([]);
      setLastDriveSync(null);
      showToast(
        `Switched Google Drive account to ${user.email || user.displayName || 'new account'}.`,
        'info'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not switch Google Drive account.';
      setDriveError(msg);
      throw err;
    } finally {
      setIsConnectingDrive(false);
    }
  }, [revokePreviousBlobUrls, showToast]);

  const refreshDriveAssets = useCallback(async () => {
    const token = getDriveAccessToken();
    if (!token) {
      await connectAndSyncDrive();
      return;
    }
    await loadDriveFolderWithToken(token, folderConfig.folderId, folderConfig.folderName);
  }, [connectAndSyncDrive, folderConfig.folderId, folderConfig.folderName, loadDriveFolderWithToken]);

  const setDriveFolderAndSync = useCallback(
    async (folderInput: string, folderName?: string) => {
      const extracted = extractDriveFolderId(folderInput);
      if (!extracted) {
        const msg = 'Invalid Google Drive folder link or ID.';
        setDriveError(msg);
        showToast(msg, 'error');
        throw new Error(msg);
      }

      let token = getDriveAccessToken();
      if (!token) {
        const authRes = await signInWithGoogleDrive(false);
        setDriveUser(authRes.user);
        token = authRes.accessToken;
      }

      await loadDriveFolderWithToken(token, extracted, folderName);
    },
    [loadDriveFolderWithToken, showToast]
  );

  const applyPickedDriveFiles = useCallback(
    async (
      files: DriveFileRecord[],
      folderId: string,
      folderName: string,
      categoryOverrides?: Record<string, Exclude<GalleryCategory, 'All'>>
    ) => {
      const token = getDriveAccessToken();
      if (!token) {
        throw new Error('Google Drive session expired. Please sign in again.');
      }
      setIsLoadingDrive(true);
      setDriveError(null);
      try {
        const resolved = await buildPortfolioItemsFromDriveFiles(
          files,
          token,
          categoryOverrides
        );
        setFolderConfig({ folderId, folderName });
        commitDriveItems(resolved, folderName);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to load selected pictures.';
        setDriveError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsLoadingDrive(false);
      }
    },
    [commitDriveItems, showToast]
  );

  const resetToDefaultDriveFolder = useCallback(async () => {
    const token = getDriveAccessToken();
    const defaultCfg = {
      folderId: BRAND_INFO.driveFolderId,
      folderName: 'Kesh Design Brand Archive',
    };
    setFolderConfig(defaultCfg);
    if (token) {
      await loadDriveFolderWithToken(token, defaultCfg.folderId, defaultCfg.folderName);
    } else {
      showToast('Reset to default folder.', 'info');
    }
  }, [loadDriveFolderWithToken, showToast]);

  const disconnectDrive = useCallback(async () => {
    await signOutGoogleDrive();
    revokePreviousBlobUrls();
    setDriveUser(null);
    setDriveAssets([]);
    setLastDriveSync(null);
    setDriveError(null);
    showToast('Disconnected from Google Drive.', 'info');
  }, [revokePreviousBlobUrls, showToast]);

  const allPortfolioItems = useMemo(() => {
    return [...driveAssets, ...mergedPublicGallery];
  }, [driveAssets, mergedPublicGallery]);

  const heroImageUrl = useMemo(() => {
    if (cmsSiteConfig?.heroImageUrl) return cmsSiteConfig.heroImageUrl;
    const cmsHero = cmsPublicGallery.find((item) => item.isHeroCandidate);
    if (cmsHero?.imageUrl) return cmsHero.imageUrl;
    return siteConfig.heroImageUrl;
  }, [cmsSiteConfig?.heroImageUrl, cmsPublicGallery, siteConfig.heroImageUrl]);

  const behindTheScenesImages = useMemo(() => {
    const cmsBts = cmsPublicGallery
      .filter((item) => item.isBehindTheScenes)
      .map((item) => item.imageUrl);
    return [
      ...cmsBts,
      REAL_BRAND_PHOTOS.ceoAtelierMachine,
      REAL_BRAND_PHOTOS.asoOkeGlamEditorial,
      REAL_BRAND_PHOTOS.goldDamaskFront,
    ].slice(0, 3);
  }, [cmsPublicGallery]);

  const toggleSavedLook = useCallback(
    (id: string, title?: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
        showToast(
          exists
            ? `Removed ${title ? `"${title}"` : 'look'} from your Inspiration Board.`
            : `Saved ${title ? `"${title}"` : 'look'} to your Inspiration Board.`,
          'info'
        );
        return next;
      });
    },
    [showToast]
  );

  const isLookSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const resetOrderDraft = useCallback(() => {
    setOrderDraft({
      ...INITIAL_ORDER_STATE,
      measurements: { ...INITIAL_ORDER_STATE.measurements },
    });
    showToast('Order form cleared.', 'info');
  }, [showToast]);

  const startOrderWithPrefill = useCallback(
    (prefill: OrderPrefill) => {
      setOrderDraft((prev) => ({
        ...prev,
        serviceType: prefill.serviceType ?? prev.serviceType,
        preferredStyleCategory: prefill.styleCategory ?? prev.preferredStyleCategory,
        fabricOption: prefill.fabricOption ?? prev.fabricOption,
        fabricType: prefill.fabricType ?? prev.fabricType,
        selectedGalleryIds: prefill.galleryItemId
          ? Array.from(new Set([prefill.galleryItemId, ...prev.selectedGalleryIds]))
          : prev.selectedGalleryIds,
        styleNotes: prefill.styleNotes
          ? prev.styleNotes
            ? `${prev.styleNotes}\n${prefill.styleNotes}`
            : prefill.styleNotes
          : prev.styleNotes,
      }));
      navigate('order');
      showToast('Added your selection to the bespoke order form.', 'success');
    },
    [navigate, showToast]
  );

  const saveOrderReceipt = useCallback(
    (receipt: SavedOrderReceipt, draftSnapshot?: OrderFormState) => {
      setOrderReceipts((prev) => [receipt, ...prev].slice(0, 20));
      void submitPublicClientOrder(receipt, draftSnapshot ?? orderDraft).catch((err) => {
        console.error('Could not sync client order to backend inbox:', err);
      });
      showToast(`Order request ${receipt.referenceId} received by Kesh Design.`);
    },
    [orderDraft, showToast]
  );

  const saveContactSubmission = useCallback(
    (entry: ContactSubmission) => {
      setContactSubmissions((prev) => [entry, ...prev].slice(0, 20));
      void submitPublicContactInquiry(entry).catch((err) => {
        console.error('Could not sync contact inquiry to backend inbox:', err);
      });
      showToast('Thank you! Your message has been received by Kesh Design.');
    },
    [showToast]
  );

  const subscribeNewsletter = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
    if (!valid) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    const existing = readLocalStorage<string[]>(STORAGE_KEYS.newsletterEmails, []);
    if (existing.includes(clean)) {
      return { ok: true, message: 'You are already on the Kesh Design lookbook list.' };
    }
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.newsletterEmails,
        JSON.stringify([clean, ...existing])
      );
    } catch {
      // ignore
    }
    return {
      ok: true,
      message: 'Welcome to the Kesh Design style journal & fabric previews.',
    };
  }, []);

  const activeDriveFolderUrl = `https://drive.google.com/drive/folders/${folderConfig.folderId}`;

  const value: StoreContextValue = {
    route,
    navigate,
    navigateTarget,
    activeGalleryCategory,
    setActiveGalleryCategory,
    openGalleryCategory,
    ownerUser,
    isAuthReady,
    isVerifiedOwner,
    refreshOwnerAuth,
    siteConfig,
    services,
    adminServices,
    cmsServiceIds,
    fabrics,
    adminFabrics,
    cmsFabricIds,
    faqs,
    adminFaqs,
    cmsFaqIds,
    allPortfolioItems,
    adminGalleryItems,
    cmsGalleryIds,
    cmsOrders,
    cmsInquiries,
    isLoadingInbox,
    heroImageUrl,
    behindTheScenesImages,
    driveAssets,
    driveUser,
    activeDriveFolderId: folderConfig.folderId,
    activeDriveFolderName: folderConfig.folderName,
    activeDriveFolderUrl,
    isDriveConnected: Boolean(driveUser && getDriveAccessToken()),
    isConnectingDrive,
    isLoadingDrive,
    driveError,
    lastDriveSync,
    connectAndSyncDrive,
    switchDriveAccount,
    refreshDriveAssets,
    setDriveFolderAndSync,
    applyPickedDriveFiles,
    resetToDefaultDriveFolder,
    disconnectDrive,
    savedIds,
    toggleSavedLook,
    isLookSaved,
    orderDraft,
    setOrderDraft,
    resetOrderDraft,
    startOrderWithPrefill,
    orderReceipts,
    saveOrderReceipt,
    contactSubmissions,
    saveContactSubmission,
    subscribeNewsletter,
    toasts,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
