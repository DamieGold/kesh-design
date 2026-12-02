import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';

const MEDIA_PREFIX = 'firestore-media://';
const MAX_DATA_URL_LENGTH = 520_000;
const mediaUrlCache = new Map<string, string>();
const inFlightResolutions = new Map<string, Promise<string>>();

export function isFirestoreMediaRef(url: string): boolean {
  return typeof url === 'string' && url.startsWith(MEDIA_PREFIX);
}

export function extractFirestoreMediaId(url: string): string | null {
  if (!isFirestoreMediaRef(url)) return null;
  const id = url.slice(MEDIA_PREFIX.length).trim();
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id) ? id : null;
}

export function getCachedMediaUrl(url: string): string | null {
  if (!isFirestoreMediaRef(url)) return url;
  return mediaUrlCache.get(url) ?? null;
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!isFirestoreMediaRef(url)) return url;
  const cached = mediaUrlCache.get(url);
  if (cached) return cached;

  const existingPromise = inFlightResolutions.get(url);
  if (existingPromise) return existingPromise;

  const assetId = extractFirestoreMediaId(url);
  if (!assetId) return '';

  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, 'mediaAssets', assetId));
      if (!snap.exists()) return '';
      const dataUrl = String(snap.data().dataUrl || '');
      if (dataUrl) {
        mediaUrlCache.set(url, dataUrl);
      }
      return dataUrl;
    } catch {
      return '';
    } finally {
      inFlightResolutions.delete(url);
    }
  })();

  inFlightResolutions.set(url, promise);
  return promise;
}

interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg';
  width: number;
  height: number;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file. Please choose a JPG, PNG, or WEBP photo.'));
    };
    img.src = objectUrl;
  });
}

function dataUrlToBlob(dataUrl: string, mimeType: string): Blob {
  const parts = dataUrl.split(',');
  const binary = atob(parts[1] || '');
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function compressImageForWeb(
  file: File,
  maxDimension = 1360
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WEBP).');
  }

  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
  let targetWidth = Math.max(1, Math.round(srcWidth * scale));
  let targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image optimization.');
  }

  const renderAttempt = (
    w: number,
    h: number,
    mime: 'image/webp' | 'image/jpeg',
    quality: number
  ) => {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL(mime, quality);
  };

  // Detect WebP encoding support cleanly
  const probe = renderAttempt(Math.min(targetWidth, 16), Math.min(targetHeight, 16), 'image/webp', 0.8);
  const preferredMime: 'image/webp' | 'image/jpeg' = probe.startsWith('data:image/webp')
    ? 'image/webp'
    : 'image/jpeg';

  let quality = 0.84;
  let dataUrl = renderAttempt(targetWidth, targetHeight, preferredMime, quality);

  // Progressively compress if needed so photos stay fast and fit safely under Firestore limits
  let attempts = 0;
  while (dataUrl.length > MAX_DATA_URL_LENGTH && attempts < 6) {
    attempts += 1;
    if (quality > 0.56) {
      quality = Number((quality - 0.1).toFixed(2));
    } else {
      targetWidth = Math.max(480, Math.round(targetWidth * 0.82));
      targetHeight = Math.max(480, Math.round(targetHeight * 0.82));
    }
    dataUrl = renderAttempt(targetWidth, targetHeight, preferredMime, quality);
  }

  if (dataUrl.length > MAX_DATA_URL_LENGTH) {
    throw new Error('Photo is still too large after optimization. Please select a smaller image.');
  }

  return {
    blob: dataUrlToBlob(dataUrl, preferredMime),
    dataUrl,
    mimeType: preferredMime,
    width: targetWidth,
    height: targetHeight,
  };
}

export interface UploadedMediaOutcome {
  imageUrl: string;
  previewDataUrl: string;
  storageMode: 'firebase-storage' | 'firestore-media';
}

export async function uploadOwnerPhoto(
  file: File,
  folder: 'hero' | 'services' | 'fabrics' | 'gallery' | 'brand'
): Promise<UploadedMediaOutcome> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to upload photos.');
  }

  const compressed = await compressImageForWeb(file);
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40) || 'photo';
  const ext = compressed.mimeType === 'image/webp' ? 'webp' : 'jpg';
  const assetId = `${folder}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // 1. Try Firebase Storage first for clean CDN URLs
  try {
    const storagePath = `kesh-media/${folder}/${assetId}-${safeBase}.${ext}`;
    const storageRef = ref(storage, storagePath);
    const uploadPromise = uploadBytes(storageRef, compressed.blob, {
      contentType: compressed.mimeType,
      cacheControl: 'public,max-age=31536000',
    }).then(() => getDownloadURL(storageRef));

    const timeoutPromise = new Promise<never>((_, reject) => {
      window.setTimeout(() => reject(new Error('Storage upload timeout')), 4500);
    });

    const downloadUrl = await Promise.race([uploadPromise, timeoutPromise]);
    return {
      imageUrl: downloadUrl,
      previewDataUrl: compressed.dataUrl,
      storageMode: 'firebase-storage',
    };
  } catch {
    // 2. Resilient fallback: store optimized asset in dedicated size-bounded mediaAssets/{assetId}
  }

  const docPath = `mediaAssets/${assetId}`;
  try {
    await setDoc(doc(db, 'mediaAssets', assetId), {
      dataUrl: compressed.dataUrl,
      mimeType: compressed.mimeType,
      fileName: `${safeBase}.${ext}`.slice(0, 160),
      width: compressed.width,
      height: compressed.height,
      uploadedBy: user.uid,
      createdAt: serverTimestamp(),
    });

    const refUrl = `${MEDIA_PREFIX}${assetId}`;
    mediaUrlCache.set(refUrl, compressed.dataUrl);
    return {
      imageUrl: refUrl,
      previewDataUrl: compressed.dataUrl,
      storageMode: 'firestore-media',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}
