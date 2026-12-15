const UNSAFE_SEGMENT = /\/\/|\/\\|[\s%]|^https?:|^\/\/|\\\\/i;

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
  if (UNSAFE_SEGMENT.test(trimmed)) {
    return false;
  }
  try {
    const decoded = decodeURIComponent(trimmed);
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