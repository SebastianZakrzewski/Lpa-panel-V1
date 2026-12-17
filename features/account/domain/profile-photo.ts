export const PROFILE_PHOTO_MAX_BYTES = 2 * 1024 * 1024;

export const PROFILE_PHOTO_TYPE_MESSAGE = "Zdjęcie ma być plikiem JPG, PNG albo WebP.";
export const PROFILE_PHOTO_SIZE_MESSAGE = "Zdjęcie ma maksymalnie 2 MB.";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ProfilePhotoCheck =
  | { ok: true }
  | { ok: false; message: string };

export function validateProfilePhoto(file: {
  mimeType: string;
  sizeBytes: number;
}): ProfilePhotoCheck {
  if (!ALLOWED_TYPES.has(file.mimeType)) {
    return { ok: false, message: PROFILE_PHOTO_TYPE_MESSAGE };
  }
  if (file.sizeBytes <= 0 || file.sizeBytes > PROFILE_PHOTO_MAX_BYTES) {
    return { ok: false, message: PROFILE_PHOTO_SIZE_MESSAGE };
  }
  return { ok: true };
}
