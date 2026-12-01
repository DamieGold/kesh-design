import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BRAND_IMAGES,
  BRAND_INFO,
  CURATED_PORTFOLIO_ITEMS,
  INITIAL_ORDER_STATE,
  REAL_BRAND_PHOTOS,
} from '../data/keshData';
import {
  buildPortfolioItemsFromDriveFiles,
  extractDriveFolderId,
  fetchKeshDriveAssets,
  getDriveAccessToken,
  getDriveFolderMetadata,
  initDriveAuth,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  type DriveFileRecord,
} from '../services/googleDrive';
import type {
  ContactSubmission,
  GalleryCategory,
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

interface StoredFolderConfig {
  folderId: string;
  folderName: string;
}

interface StoreContextValue {
  route: PageRoute;
  navigate: (nextRoute: PageRoute) => void;
  activeGalleryCategory: GalleryCategory;
  setActiveGalleryCategory: (cat: GalleryCategory) => void;
  openGalleryCategory: (cat: GalleryCategory) => void;

  // Portfolio & Google Drive
  allPortfolioItems: PortfolioItem[];
  driveAssets: PortfolioItem[];
  heroImageUrl: string;
  behindTheScenesImages: string[];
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
  const [activeGalleryCategory, setActiveGalleryCategory] = useState<GalleryCategory>('All');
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

  const openGalleryCategory = useCallback((cat: GalleryCategory) => {
    setActiveGalleryCategory(cat);
    setRoute('gallery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
        `Switched Google Drive account to ${user.email || user.displayName || 'new account'}. Pick a folder to load photos.`,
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
      showToast('Reset to default Kesh Design Google Drive folder.', 'info');
    }
  }, [loadDriveFolderWithToken, showToast]);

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
    return [...driveAssets, ...CURATED_PORTFOLIO_ITEMS];
  }, [driveAssets]);

  const heroImageUrl = useMemo(() => {
    const driveHero = driveAssets.find((item) => item.isHeroCandidate) ?? driveAssets[0];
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
      REAL_BRAND_PHOTOS.ceoAtelierMachine,
      REAL_BRAND_PHOTOS.asoOkeGlamEditorial,
      REAL_BRAND_PHOTOS.goldDamaskFront,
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

  const activeDriveFolderUrl = `https://drive.google.com/drive/folders/${folderConfig.folderId}`;

  const value: StoreContextValue = {
    route,
    navigate,
    activeGalleryCategory,
    setActiveGalleryCategory,
    openGalleryCategory,
    allPortfolioItems,
    driveAssets,
    heroImageUrl,
    behindTheScenesImages,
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
