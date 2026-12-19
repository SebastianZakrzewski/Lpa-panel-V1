export type NavigationClickFlags = {
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  button: number;
  defaultPrevented: boolean;
};

export function isModifiedNavigationClick(flags: NavigationClickFlags): boolean {
  return (
    flags.defaultPrevented ||
    flags.metaKey ||
    flags.ctrlKey ||
    flags.shiftKey ||
    flags.altKey ||
    flags.button !== 0
  );
}

export function normalizeAppPath(pathname: string, search: string): string {
  const query = search ? (search.startsWith("?") ? search : `?${search}`) : "";
  return `${pathname}${query}`;
}

/** True when `href` targets the same document path and query as the current location. */
export function isSameDocumentNavigation(
  href: string,
  pathname: string,
  searchParams: URLSearchParams,
): boolean {
  if (href.startsWith("#")) {
    return true;
  }
  try {
    const base = "https://app.invalid";
    const target = new URL(href, base);
    const currentSearch = searchParams.toString();
    const current = normalizeAppPath(pathname, currentSearch ? `?${currentSearch}` : "");
    const targetPath = normalizeAppPath(target.pathname, target.search);
    if (target.hash && targetPath === current) {
      return true;
    }
    return targetPath === current;
  } catch {
    return true;
  }
}

export function isInternalPanelHref(href: string): boolean {
  if (!href || href.startsWith("#")) {
    return false;
  }
  if (href.startsWith("/") && !href.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(href, "https://app.invalid");
    return parsed.origin === "https://app.invalid";
  } catch {
    return false;
  }
}

/** Anchors that should not trigger in-app route progress (new tab, download, etc.). */
export function isProgressNavigationAnchor(anchor: HTMLAnchorElement): boolean {
  if (anchor.hasAttribute("download")) {
    return false;
  }
  const target = anchor.target;
  if (target && target !== "_self") {
    return false;
  }
  return true;
}

export function shouldStartRouteNavigationProgress(input: {
  href: string;
  pathname: string;
  searchParams: URLSearchParams;
  click?: NavigationClickFlags;
}): boolean {
  if (!isInternalPanelHref(input.href)) {
    return false;
  }
  if (input.click && isModifiedNavigationClick(input.click)) {
    return false;
  }
  if (isSameDocumentNavigation(input.href, input.pathname, input.searchParams)) {
    return false;
  }
  return true;
}