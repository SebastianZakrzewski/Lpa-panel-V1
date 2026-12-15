const UNSAFE_SEGMENT = /\/\/|\/\\|[\s%]|^https?:|^\/\/|\\\\/i;

const ENCODED_BYTE = /%([0-9a-f]{2})/gi;

function hasRawControlChar(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

function hasEncodedControlOrDel(text: string): boolean {
  for (const match of text.matchAll(ENCODED_BYTE)) {
    const hex = match[1];
    if (!hex) {
      continue;
    }
    const byte = Number.parseInt(hex, 16);
    if (byte <= 0x1f || byte === 0x7f) {
      return true;
    }
  }
  return false;
}

function hasBackslashVariant(text: string): boolean {
  return text.includes("\\") || /%5c/i.test(text);
}

function pathHasForbiddenChars(text: string): boolean {
  return (
    hasRawControlChar(text) ||
    hasEncodedControlOrDel(text) ||
    hasBackslashVariant(text)
  );
}

/**
 * E05 / AD-72: same-origin relative path only (framework-free; safe for proxy and server).
 */
export function isSafeRelativeReturnPath(
  candidate: string | null | undefined,
): candidate is string {
  if (candidate === null || candidate === undefined) {
    return false;
  }
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return false;
  }
  if (pathHasForbiddenChars(trimmed) || UNSAFE_SEGMENT.test(trimmed)) {
    return false;
  }
  try {
    const decoded = decodeURIComponent(trimmed);
    if (pathHasForbiddenChars(decoded)) {
      return false;
    }
    if (decoded !== trimmed && UNSAFE_SEGMENT.test(decoded)) {
      return false;
    }
    if (decoded.includes("://") || decoded.startsWith("//")) {
      return false;
    }
  } catch {
    return false;
  }
  return true;
}