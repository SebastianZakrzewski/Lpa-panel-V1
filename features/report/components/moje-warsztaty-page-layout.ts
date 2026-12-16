/**
 * Prototype spacing / radius tokens for `/months` (Moje warsztaty).
 * Breakpoints: mobile <640 · tablet 640–1023 (sm–lg) · laptop 1024–1439 (lg) · desktop ≥1440.
 */
export const MOJE_WARSZTATY_CONTENT_MAX_WIDTH_CLASS = "max-w-[1600px]";

/** Side gutters: 16 · 24 · 32 · 48–64 px */
export const MOJE_WARSZTATY_PAGE_GUTTER_CLASS =
  "px-4 sm:px-6 lg:px-8 min-[1440px]:px-12 2xl:px-16";

/** Top padding: 16 · 24 · 24 · 32 px (bottom keeps mobile tab bar clearance). */
export const MOJE_WARSZTATY_PAGE_VERTICAL_CLASS =
  "pt-4 pb-24 sm:pb-8 sm:pt-6 lg:pt-6 min-[1440px]:pt-8";

export const MOJE_WARSZTATY_MAIN_CLASS = [
  "mx-auto w-full",
  MOJE_WARSZTATY_CONTENT_MAX_WIDTH_CLASS,
  MOJE_WARSZTATY_PAGE_GUTTER_CLASS,
  MOJE_WARSZTATY_PAGE_VERTICAL_CLASS,
].join(" ");

/** Section stack: 16 · 20 · 24 · 24 px */
export const MOJE_WARSZTATY_SECTION_GAP_CLASS = "gap-4 sm:gap-5 lg:gap-6";

/** Cards: radius 12 · 16 · 16 · 16 px */
export const MOJE_WARSZTATY_CARD_RADIUS_CLASS = "rounded-xl sm:rounded-2xl";

export const MOJE_WARSZTATY_CARD_SURFACE_CLASS = [
  MOJE_WARSZTATY_CARD_RADIUS_CLASS,
  "border border-secondary bg-primary shadow-xs",
].join(" ");

/** Hero banner radius: 16 · 16 · 20 · 20 px */
export const MOJE_WARSZTATY_HERO_RADIUS_CLASS = "rounded-2xl lg:rounded-[20px]";

/** Card / panel inner padding: 16 · 20 · 24 · 24 px */
export const MOJE_WARSZTATY_CARD_PADDING_CLASS = "p-4 sm:p-5 lg:p-6";

/** Hero title: 24 · 28 · 30 · 32 px */
export const MOJE_WARSZTATY_HERO_TITLE_CLASS =
  "text-[24px] leading-tight font-semibold sm:text-[28px] lg:text-[30px] min-[1440px]:text-[32px]";

/** Body copy: 14–16 px */
export const MOJE_WARSZTATY_BODY_TEXT_CLASS = "text-sm sm:text-base";