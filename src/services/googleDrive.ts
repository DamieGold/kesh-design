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

const provider = new GoogleAuthProvider();
DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));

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
      // User session restored without an in-memory OAuth access token; prompt sign-in when needed
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
};

export const signInWithGoogleDrive = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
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

interface DriveFileRecord {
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

function classifyDriveAsset(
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
  if (haystack.includes('corporate') || haystack.includes('office') || haystack.includes('suit') || haystack.includes('blazer')) {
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
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

async function listFolderChildren(
  folderId: string,
  accessToken: string
): Promise<DriveFileRecord[]> {
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent(
    'files(id,name,mimeType,thumbnailLink,webViewLink,imageMediaMetadata)'
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=60&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        'Access to the Kesh Design Google Drive folder was denied. Ensure your Google account has view access to the shared folder.'
      );
    }
    throw new Error(`Google Drive request failed (${res.status}).`);
  }

  const data = (await res.json()) as { files?: DriveFileRecord[] };
  return data.files ?? [];
}

async function fetchDriveImageBlobUrl(
  file: DriveFileRecord,
  accessToken: string
): Promise<string> {
  // Fetch authenticated media bytes so private/shared Drive images always load cleanly inside <img>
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
    // Fall back to high-res thumbnail link if blob stream fails
  }

  if (file.thumbnailLink) {
    return file.thumbnailLink.replace(/=s\d+$/, '=s1200');
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w1200`;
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

  // Inspect up to 8 subfolders (e.g., Bridal, Ankara, Fabrics, Corporate, Behind The Scenes)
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

  // Cap at 36 images to keep client memory crisp and fast
  const selectedImages = imageRecords.slice(0, 36);

  const resolvedItems = await Promise.all(
    selectedImages.map(async (file, index): Promise<PortfolioItem> => {
      const { category, isBehindTheScenes, isHeroCandidate } = classifyDriveAsset(
        file.name,
        file.parentFolderName
      );
      const imageUrl = await fetchDriveImageBlobUrl(file, accessToken);

      const width = file.imageMediaMetadata?.width ?? 3;
      const height = file.imageMediaMetadata?.height ?? 4;
      const aspect: PortfolioItem['aspect'] =
        width > height * 1.1 ? 'landscape' : height > width * 1.3 ? 'tall' : 'portrait';

      return {
        id: `drive-${file.id}`,
        title: formatReadableTitle(file.name, category, index),
        category,
        subCategory: file.parentFolderName || 'Kesh Design Archive',
        imageUrl,
        aspect,
        description: `Authentic Kesh Design portfolio piece sourced directly from the studio archive${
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
        isHeroCandidate,
        isBehindTheScenes,
      };
    })
  );

  return resolvedItems;
}
