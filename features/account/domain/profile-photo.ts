export const PROFILE_PHOTO_MAX_BYTES = 2 * 1024 * 1024;

export const PROFILE_PHOTO_TYPE_MESSAGE = "Zdjęcie ma być plikiem JPG, PNG albo WebP.";
export const PROFILE_PHOTO_SIZE_MESSAGE = "Zdjęcie ma maksymalnie 2 MB.";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ProfilePhotoCheck =
  | { ok: true; contentType: "image/jpeg" | "image/png" | "image/webp" }
  | { ok: false; message: string };

function webpSignature(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

/** Sniff jpeg, png, or webp from bytes. Ignores the client-declared MIME. */
export function sniffProfilePhotoContentType(
  bytes: Uint8Array,
): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (webpSignature(bytes)) {
    return "image/webp";
  }
  return null;
}

export function validateProfilePhoto(file: {
  mimeType: string;
  sizeBytes: number;
  bytes: Uint8Array;
}): ProfilePhotoCheck {
  if (!ALLOWED_TYPES.has(file.mimeType)) {
    return { ok: false, message: PROFILE_PHOTO_TYPE_MESSAGE };
  }
  if (file.sizeBytes <= 0 || file.sizeBytes > PROFILE_PHOTO_MAX_BYTES) {
    return { ok: false, message: PROFILE_PHOTO_SIZE_MESSAGE };
  }
  const sniffed = sniffProfilePhotoContentType(file.bytes);
  if (!sniffed || sniffed !== file.mimeType) {
    return { ok: false, message: PROFILE_PHOTO_TYPE_MESSAGE };
  }
  return { ok: true, contentType: sniffed };
}