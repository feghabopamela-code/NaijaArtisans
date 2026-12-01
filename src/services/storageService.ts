import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from '../lib/firebase';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

export interface UploadResult {
  url: string;
  provider: 'firebase-storage' | 'server-fallback';
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Please select a JPEG, PNG, or WebP image.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Image file must be 3 MB or smaller.';
  }
  return null;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadValidatedImage(
  file: File,
  folder: 'profiles' | 'portfolios' | 'categories',
  ownerUid: string
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to upload images.');
  }
  if (!user.emailVerified) {
    throw new Error('Please verify your email address before uploading images.');
  }

  const safeExt =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const safeName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  // Primary path: Firebase Storage
  try {
    const storagePath = `${folder}/${ownerUid}/${safeName}`;
    const storageRef = ref(storage, storagePath);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
    });
    const url = await getDownloadURL(snapshot.ref);
    return { url, provider: 'firebase-storage' };
  } catch (storageErr) {
    console.warn(
      'Firebase Storage upload unavailable or unconfigured, using authenticated server upload fallback.',
      storageErr
    );
  }

  // Fallback path: Authenticated Express upload route
  const idToken = await user.getIdToken();
  const dataBase64 = await fileToBase64(file);
  const resp = await fetch('/api/uploads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      dataBase64,
      folder,
    }),
  });

  if (!resp.ok) {
    const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(errPayload.error || 'Image upload failed. Please try again.');
  }

  const data = (await resp.json()) as { url: string };
  return { url: data.url, provider: 'server-fallback' };
}
