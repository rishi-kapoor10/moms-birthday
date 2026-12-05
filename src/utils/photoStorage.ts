import { DEFAULT_PHOTO_CAPTIONS } from '../data/experienceData';
import { MemoryPhoto, PhotoChapterPlacement } from '../types/experience';

const DB_NAME = 'maa-birthday-memories-db';
const DB_VERSION = 1;
const STORE_NAME = 'photos';
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_DIMENSION = 1600;

export interface StorageStatus {
  available: boolean;
  warning: string | null;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local photo storage.'));
  });
}

export async function loadStoredPhotos(): Promise<{ photos: MemoryPhoto[]; status: StorageStatus }> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = (request.result as MemoryPhoto[]) || [];
        items.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
        db.close();
        resolve({ photos: items, status: { available: true, warning: null } });
      };
      request.onerror = () => {
        db.close();
        reject(request.error ?? new Error('Unable to read saved photographs.'));
      };
    });
  } catch {
    return {
      photos: [],
      status: {
        available: false,
        warning:
          'Browser storage is unavailable or restricted here. Photographs you add will display during this visit, but may not stay saved after closing the page.',
      },
    };
  }
}

export async function saveAllStoredPhotos(photos: MemoryPhoto[]): Promise<StorageStatus> {
  const uploadedOnly = photos.filter((p) => p.source === 'uploaded');
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const clearReq = store.clear();

      clearReq.onsuccess = () => {
        for (const photo of uploadedOnly) {
          store.put(photo);
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to save photographs locally.'));
      };
    });
    return { available: true, warning: null };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      available: false,
      warning: isQuota
        ? 'Your browser storage is full, so some newly added photographs may not persist after closing the page.'
        : 'Browser storage is currently unavailable. Your photographs will remain visible until this tab is closed.',
    };
  }
}

export async function clearAllStoredPhotos(): Promise<StorageStatus> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
    return { available: true, warning: null };
  } catch {
    return {
      available: false,
      warning: 'Could not clear local browser storage.',
    };
  }
}

export interface PublicPhotoEntry {
  src: string;
  caption?: string;
  date?: string;
  chapter?: PhotoChapterPlacement;
  isCover?: boolean;
}

export async function loadPublicPhotos(): Promise<MemoryPhoto[]> {
  try {
    const res = await fetch('/photos/manifest.json', { cache: 'no-cache' });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) return [];
    const entries = (await res.json()) as PublicPhotoEntry[];
    if (!Array.isArray(entries)) return [];
    return entries
      .filter((entry) => entry && typeof entry.src === 'string' && entry.src.trim().length > 0)
      .map((entry, idx) => ({
        id: `public-${idx}-${entry.src}`,
        src: entry.src.startsWith('/') ? entry.src : `/photos/${entry.src}`,
        caption:
          entry.caption?.trim() ||
          DEFAULT_PHOTO_CAPTIONS[idx % DEFAULT_PHOTO_CAPTIONS.length],
        date: entry.date?.trim() || '',
        chapter: entry.chapter || 'chapter1',
        isCover: Boolean(entry.isCover),
        source: 'public',
        order: idx,
        createdAt: idx,
      }));
  } catch {
    return [];
  }
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported image format. Please choose JPEG, PNG, or WebP images.`;
  }
  if (file.size > 25 * 1024 * 1024) {
    return `"${file.name}" is larger than 25 MB. Please choose a smaller photograph.`;
  }
  return null;
}

export function readAndOptimizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error(`Invalid image data for "${file.name}".`));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const { width, height } = img;
        if (width <= MAX_DIMENSION && height <= MAX_DIMENSION && file.size <= 1.2 * 1024 * 1024) {
          resolve(rawDataUrl);
          return;
        }

        const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const optimized = canvas.toDataURL(outputType, 0.86);
        resolve(optimized);
      };
      img.onerror = () => reject(new Error(`"${file.name}" could not be decoded as an image.`));
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
