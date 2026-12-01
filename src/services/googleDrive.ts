import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { BRAND_INFO } from '../data/keshData';
import type { GalleryCategory, PortfolioItem } from '../types';

export const DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

function createGoogleProvider(forceAccountSelection = false): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));
  if (forceAccountSelection) {
    provider.setCustomParameters({ prompt: 'select_account' });
  }
  return provider;
}

let isSigningIn = false;
// Strictly in-memory token cache (never stored in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export const initDriveAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthSignedOut?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!user) {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
};

export const signInWithGoogleDrive = async (
  forceAccountSelection = false
): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const provider = createGoogleProvider(forceAccountSelection);
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive access permission. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getDriveAccessToken = (): string | null => cachedAccessToken;

export const signOutGoogleDrive = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

/**
 * Extracts a Google Drive folder ID from a full Drive URL or a raw folder ID string.
 */
export function extractDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /folders/<id>
  const foldersMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (foldersMatch?.[1]) return foldersMatch[1];

  // Match ?id=<id> or &id=<id>
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idParamMatch?.[1]) return idParamMatch[1];

  // Raw folder ID (letters, numbers, dashes, underscores, typically 15-60 chars)
  if (/^[a-zA-Z0-9_-]{10,80}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export interface DriveFolderItem {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

export interface DriveFileRecord {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  imageMediaMetadata?: {
    width?: number;
    height?: number;
  };
  parentFolderName?: string;
}

export function classifyDriveAsset(
  fileName: string,
  folderName = ''
): {
  category: Exclude<GalleryCategory, 'All'>;
  isBehindTheScenes: boolean;
  isHeroCandidate: boolean;
} {
  const haystack = `${folderName} ${fileName}`.toLowerCase();

  if (haystack.includes('bridal') || haystack.includes('bride') || haystack.includes('wedding')) {
    return { category: 'Bridal Wear', isBehindTheScenes: false, isHeroCandidate: true };
  }
  if (
    haystack.includes('corporate') ||
    haystack.includes('office') ||
    haystack.includes('suit') ||
    haystack.includes('blazer')
  ) {
    return { category: 'Corporate Wear', isBehindTheScenes: false, isHeroCandidate: true };
  }
  if (haystack.includes('ankara') || haystack.includes('wax') || haystack.includes('print')) {
    return { category: 'Ankara', isBehindTheScenes: false, isHeroCandidate: true };
  }
  if (haystack.includes('lace') || haystack.includes('asoebi') || haystack.includes('aso-ebi')) {
    return { category: 'Lace', isBehindTheScenes: false, isHeroCandidate: true };
  }
  if (
    haystack.includes('fabric') ||
    haystack.includes('textile') ||
    haystack.includes('material') ||
    haystack.includes('satin') ||
    haystack.includes('silk') ||
    haystack.includes('chiffon') ||
    haystack.includes('crepe') ||
    haystack.includes('aso-oke') ||
    haystack.includes('asooke')
  ) {
    return { category: 'Fabric Collections', isBehindTheScenes: false, isHeroCandidate: false };
  }
  if (
    haystack.includes('native') ||
    haystack.includes('trad') ||
    haystack.includes('iro') ||
    haystack.includes('buba') ||
    haystack.includes('boubou') ||
    haystack.includes('kaftan')
  ) {
    return { category: 'Native Wear', isBehindTheScenes: false, isHeroCandidate: true };
  }
  if (
    haystack.includes('ready') ||
    haystack.includes('rtw') ||
    haystack.includes('casual') ||
    haystack.includes('studio') ||
    haystack.includes('behind') ||
    haystack.includes('tailor') ||
    haystack.includes('sewing') ||
    haystack.includes('atelier')
  ) {
    const isBts =
      haystack.includes('studio') ||
      haystack.includes('behind') ||
      haystack.includes('tailor') ||
      haystack.includes('sewing') ||
      haystack.includes('atelier');
    return {
      category: 'Ready-to-Wear',
      isBehindTheScenes: isBts,
      isHeroCandidate: !isBts,
    };
  }
  return { category: 'Occasion Dresses', isBehindTheScenes: false, isHeroCandidate: true };
}

function formatReadableTitle(fileName: string, fallbackCategory: string, index: number): string {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned || /^(img|dsc|pxl|whatsapp|photo|image|\d+)/i.test(cleaned)) {
    return `Kesh Design ${fallbackCategory} Look ${index + 1}`;
  }
  return cleaned
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1).toLowerCase() : ''))
    .join(' ');
}

function escapeDriveQueryValue(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function getDriveFolderMetadata(
  folderId: string,
  accessToken: string
): Promise<DriveFolderItem> {
  const fields = encodeURIComponent('id,name,webViewLink,modifiedTime');
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?fields=${fields}&supportsAllDrives=true`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Folder not found. Check the link or verify your Google account has access.');
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error('Access denied for this Google Drive folder. Try switching Google accounts.');
    }
    throw new Error(`Could not inspect Google Drive folder (${res.status}).`);
  }
  return (await res.json()) as DriveFolderItem;
}

export async function listDriveFolders(
  accessToken: string,
  options: {
    scope: 'my-drive' | 'shared';
    search?: string;
  }
): Promise<DriveFolderItem[]> {
  const clauses = ["mimeType = 'application/vnd.google-apps.folder'", 'trashed = false'];
  if (options.scope === 'shared') {
    clauses.push('sharedWithMe = true');
  } else if (!options.search?.trim()) {
    clauses.push("'root' in parents");
  }
  if (options.search?.trim()) {
    clauses.push(`name contains '${escapeDriveQueryValue(options.search.trim())}'`);
  }

  const query = encodeURIComponent(clauses.join(' and '));
  const fields = encodeURIComponent('files(id,name,webViewLink,modifiedTime)');
  const orderBy = encodeURIComponent('modifiedTime desc');
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=${orderBy}&pageSize=50&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error('Google Drive session expired. Please sign in again.');
    }
    throw new Error(`Unable to list Google Drive folders (${res.status}).`);
  }

  const data = (await res.json()) as { files?: DriveFolderItem[] };
  return data.files ?? [];
}

export async function listFolderChildren(
  folderId: string,
  accessToken: string
): Promise<DriveFileRecord[]> {
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent(
    'files(id,name,mimeType,thumbnailLink,webViewLink,imageMediaMetadata)'
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=80&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        'Access to this Google Drive folder was denied. Ensure your selected Google account has view access.'
      );
    }
    if (res.status === 404) {
      throw new Error('This Google Drive folder could not be found.');
    }
    throw new Error(`Google Drive request failed (${res.status}).`);
  }

  const data = (await res.json()) as { files?: DriveFileRecord[] };
  return data.files ?? [];
}

export async function listDriveFolderContentsForPicker(
  folderId: string,
  accessToken: string
): Promise<{
  folders: DriveFolderItem[];
  images: DriveFileRecord[];
}> {
  const children = await listFolderChildren(folderId, accessToken);
  const folders: DriveFolderItem[] = [];
  const images: DriveFileRecord[] = [];

  for (const child of children) {
    if (child.mimeType === 'application/vnd.google-apps.folder') {
      folders.push({
        id: child.id,
        name: child.name,
        webViewLink: child.webViewLink,
      });
    } else if (child.mimeType.startsWith('image/')) {
      images.push(child);
    }
  }

  return { folders, images };
}

export async function fetchDriveImageBlobUrl(
  file: DriveFileRecord,
  accessToken: string
): Promise<string> {
  try {
    const mediaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    if (mediaRes.ok) {
      const blob = await mediaRes.blob();
      if (blob.size > 0) {
        return URL.createObjectURL(blob);
      }
    }
  } catch {
    // Fall back to high-res thumbnail link
  }

  if (file.thumbnailLink) {
    return file.thumbnailLink.replace(/=s\d+$/, '=s1200');
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w1200`;
}

export async function buildPortfolioItemsFromDriveFiles(
  files: DriveFileRecord[],
  accessToken: string,
  categoryOverrides?: Record<string, Exclude<GalleryCategory, 'All'>>
): Promise<PortfolioItem[]> {
  const capped = files.slice(0, 36);
  return Promise.all(
    capped.map(async (file, index): Promise<PortfolioItem> => {
      const classified = classifyDriveAsset(file.name, file.parentFolderName);
      const category = categoryOverrides?.[file.id] ?? classified.category;
      const imageUrl = await fetchDriveImageBlobUrl(file, accessToken);

      const width = file.imageMediaMetadata?.width ?? 3;
      const height = file.imageMediaMetadata?.height ?? 4;
      const aspect: PortfolioItem['aspect'] =
        width > height * 1.1 ? 'landscape' : height > width * 1.3 ? 'tall' : 'portrait';

      return {
        id: `drive-${file.id}`,
        title: formatReadableTitle(file.name, category, index),
        category,
        subCategory: file.parentFolderName || 'Google Drive Selection',
        imageUrl,
        aspect,
        description: `Authentic Kesh Design portfolio piece sourced from Google Drive${
          file.parentFolderName ? ` (${file.parentFolderName})` : ''
        }.`,
        craftsmanshipNote: 'Bespoke Nigerian tailoring crafted at Kesh Design Atelier, Ibadan.',
        fabricUsed:
          category === 'Fabric Collections'
            ? 'Curated Kesh Design Textile Archive'
            : 'Custom-selected Luxury Fabric',
        source: 'drive',
        driveFileId: file.id,
        driveWebViewLink: file.webViewLink,
        isHeroCandidate: classified.isHeroCandidate,
        isBehindTheScenes: classified.isBehindTheScenes,
      };
    })
  );
}

export async function fetchKeshDriveAssets(
  accessToken: string,
  folderId: string = BRAND_INFO.driveFolderId
): Promise<PortfolioItem[]> {
  const rootFiles = await listFolderChildren(folderId, accessToken);

  const imageRecords: DriveFileRecord[] = [];
  const subFolders: DriveFileRecord[] = [];

  for (const item of rootFiles) {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      subFolders.push(item);
    } else if (item.mimeType.startsWith('image/')) {
      imageRecords.push({ ...item, parentFolderName: '' });
    }
  }

  // Inspect up to 8 subfolders
  if (subFolders.length > 0) {
    const subResults = await Promise.allSettled(
      subFolders.slice(0, 8).map(async (folder) => {
        const children = await listFolderChildren(folder.id, accessToken);
        return children
          .filter((child) => child.mimeType.startsWith('image/'))
          .map((child) => ({ ...child, parentFolderName: folder.name }));
      })
    );

    for (const res of subResults) {
      if (res.status === 'fulfilled') {
        imageRecords.push(...res.value);
      }
    }
  }

  return buildPortfolioItemsFromDriveFiles(imageRecords, accessToken);
}
