import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BRAND_IMAGES,
  CURATED_PORTFOLIO_ITEMS,
  INITIAL_ORDER_STATE,
} from '../data/keshData';
import {
  fetchKeshDriveAssets,
  getDriveAccessToken,
  initDriveAuth,
  signInWithGoogleDrive,
  signOutGoogleDrive,
} from '../services/googleDrive';
import type {
  ContactSubmission,
  OrderFormState,
  OrderPrefill,
  PageRoute,
  PortfolioItem,
  SavedOrderReceipt,
} from '../types';

const STORAGE_KEYS = {
  savedLooks: 'kesh_saved_inspirations_v1',
  orderDraft: 'kesh_order_draft_v1',
  orderReceipts: 'kesh_order_receipts_v1',
  contactMessages: 'kesh_contact_messages_v1',
  newsletterEmails: 'kesh_newsletter_emails_v1',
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
];

function parseHashRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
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

interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  route: PageRoute;
  navigate: (nextRoute: PageRoute) => void;

  // Portfolio & Google Drive
  allPortfolioItems: PortfolioItem[];
  driveAssets: PortfolioItem[];
  heroImageUrl: string;
  behindTheScenesImages: string[];
  driveUser: User | null;
  isDriveConnected: boolean;
  isConnectingDrive: boolean;
  isLoadingDrive: boolean;
  driveError: string | null;
  lastDriveSync: string | null;
  connectAndSyncDrive: () => Promise<void>;
  refreshDriveAssets: () => Promise<void>;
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
  saveOrderReceipt: (receipt: SavedOrderReceipt) => void;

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
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveAssets, setDriveAssets] = useState<PortfolioItem[]>([]);
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [lastDriveSync, setLastDriveSync] = useState<string | null>(null);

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

  // Sync URL hash and document title
  useEffect(() => {
    document.title = PAGE_TITLES[route];
    const targetHash = route === 'home' ? '#/' : `#/${route}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Persist local storage slices safely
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

  // Cleanup created blob URLs on unmount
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

  const loadDriveFolderWithToken = useCallback(
    async (accessToken: string) => {
      setIsLoadingDrive(true);
      setDriveError(null);
      try {
        const items = await fetchKeshDriveAssets(accessToken);
        revokePreviousBlobUrls();
        blobUrlsRef.current = items
          .map((item) => item.imageUrl)
          .filter((url) => url.startsWith('blob:'));
        setDriveAssets(items);
        setLastDriveSync(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
        if (items.length > 0) {
          showToast(`Loaded ${items.length} brand photo${items.length === 1 ? '' : 's'} from Google Drive.`);
        } else {
          showToast(
            'Connected to Google Drive, but no image files were found in the folder.',
            'info'
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to load Google Drive brand library.';
        setDriveError(msg);
        showToast(msg, 'error');
      } finally {
        setIsLoadingDrive(false);
      }
    },
    [revokePreviousBlobUrls, showToast]
  );

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user) => {
        setDriveUser(user);
      },
      () => {
        setDriveUser(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const connectAndSyncDrive = useCallback(async () => {
    setIsConnectingDrive(true);
    setDriveError(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setDriveUser(user);
      await loadDriveFolderWithToken(accessToken);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google Sign-In was canceled or could not complete.';
      setDriveError(msg);
      showToast('Unable to connect Google Drive. Please try again.', 'error');
    } finally {
      setIsConnectingDrive(false);
    }
  }, [loadDriveFolderWithToken, showToast]);

  const refreshDriveAssets = useCallback(async () => {
    const token = getDriveAccessToken();
    if (!token) {
      await connectAndSyncDrive();
      return;
    }
    await loadDriveFolderWithToken(token);
  }, [connectAndSyncDrive, loadDriveFolderWithToken]);

  const disconnectDrive = useCallback(async () => {
    await signOutGoogleDrive();
    revokePreviousBlobUrls();
    setDriveUser(null);
    setDriveAssets([]);
    setLastDriveSync(null);
    setDriveError(null);
    showToast('Disconnected from Google Drive. Showing curated lookbook.', 'info');
  }, [revokePreviousBlobUrls, showToast]);

  const allPortfolioItems = useMemo(() => {
    // Prioritize authentic Google Drive folder images first when connected
    return [...driveAssets, ...CURATED_PORTFOLIO_ITEMS];
  }, [driveAssets]);

  const heroImageUrl = useMemo(() => {
    const driveHero = driveAssets.find((item) => item.isHeroCandidate);
    return driveHero?.imageUrl ?? BRAND_IMAGES.heroCouture;
  }, [driveAssets]);

  const behindTheScenesImages = useMemo(() => {
    const driveBts = driveAssets
      .filter((item) => item.isBehindTheScenes)
      .map((item) => item.imageUrl);
    if (driveBts.length >= 2) return driveBts.slice(0, 3);
    const extras = driveAssets
      .filter((item) => !item.isBehindTheScenes)
      .slice(0, 2)
      .map((item) => item.imageUrl);
    return [
      ...driveBts,
      ...extras,
      BRAND_IMAGES.atelierStudio,
      BRAND_IMAGES.fabricCollection,
      BRAND_IMAGES.bridalLace,
    ].slice(0, 3);
  }, [driveAssets]);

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
    (receipt: SavedOrderReceipt) => {
      setOrderReceipts((prev) => [receipt, ...prev].slice(0, 20));
      showToast(`Order request ${receipt.referenceId} saved to your receipt archive.`);
    },
    [showToast]
  );

  const saveContactSubmission = useCallback(
    (entry: ContactSubmission) => {
      setContactSubmissions((prev) => [entry, ...prev].slice(0, 20));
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

  const value: StoreContextValue = {
    route,
    navigate,
    allPortfolioItems,
    driveAssets,
    heroImageUrl,
    behindTheScenesImages,
    driveUser,
    isDriveConnected: Boolean(driveUser && getDriveAccessToken()),
    isConnectingDrive,
    isLoadingDrive,
    driveError,
    lastDriveSync,
    connectAndSyncDrive,
    refreshDriveAssets,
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
