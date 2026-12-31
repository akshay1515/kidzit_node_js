export const MAX_AVATAR_BYTES = 10 * 1024 * 1024; // 10 MB source limit before client resize

export function getProfileAvatarUrl(
  avatarUrl: string | undefined,
  fallbackUrl: string
): string {
  const trimmed = avatarUrl?.trim();
  return trimmed ? trimmed : fallbackUrl;
}

export function isValidAvatarFile(file: { type: string; size: number }): {
  ok: boolean;
  error?: string;
} {
  if (!file.type || !file.type.startsWith('image/')) {
    return { ok: false, error: 'Please select an image file (JPG, PNG, or WebP).' };
  }
  if (file.size <= 0) {
    return { ok: false, error: 'That image file appears to be empty.' };
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return { ok: false, error: 'Please choose an image smaller than 10 MB.' };
  }
  return { ok: true };
}

export function computeSquareCrop(
  width: number,
  height: number,
  targetSize = 320
): { sx: number; sy: number; sw: number; sh: number; size: number } {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const side = Math.min(safeW, safeH);
  const sx = Math.floor((safeW - side) / 2);
  const sy = Math.floor((safeH - side) / 2);
  const size = Math.max(64, Math.min(targetSize, side > targetSize ? targetSize : side));
  return { sx, sy, sw: side, sh: side, size };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = src;
  });
}

/**
 * Center-crops and compresses an uploaded image file to a compact square JPEG data URL
 * so profile photos persist reliably in localStorage without hitting storage quotas.
 */
export async function resizeImageFileToDataUrl(
  file: File,
  targetSize = 320
): Promise<string> {
  const validation = isValidAvatarFile(file);
  if (!validation.ok) {
    throw new Error(validation.error ?? 'Invalid image file.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);
  const crop = computeSquareCrop(img.naturalWidth || img.width, img.naturalHeight || img.height, targetSize);

  const canvas = document.createElement('canvas');
  canvas.width = crop.size;
  canvas.height = crop.size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawDataUrl;

  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.size, crop.size);
  return canvas.toDataURL('image/jpeg', 0.86);
}
