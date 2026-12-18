/**
 * Shared layout tokens for trainer hub pages: `/pulpit`, `/reports`, `/months`.
 * Breakpoints: mobile <640 · tablet 640–1023 (sm–lg) · laptop 1024–1439 (lg) · desktop ≥1440.
 */
/** Claude Console chrome: near-white shell, not `bg-secondary` gray. */
export const TRAINER_SHELL_CHROME_BG_CLASS = "bg-[#fcfcfc]";
export const TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS = "border-black/10";
export const TRAINER_SHELL_RAIL_BORDER_CLASS = "border-r border-black/10";
export const TRAINER_SHELL_CANVAS_BG_CLASS = "bg-white";

export const TRAINER_HUB_CONTENT_MAX_WIDTH_CLASS = "max-w-[992px]";

/** Side gutters: 24 px */
export const TRAINER_HUB_PAGE_GUTTER_CLASS = "px-6";

/** Page padding: 24 px. No tab-bar clearance. */
export const TRAINER_HUB_PAGE_VERTICAL_CLASS = "py-6";

/** Quiet fields (forms): 28 px, soft radius, tertiary fill. */
export const TRAINER_HUB_FIELD_CLASS =
  "h-7 min-h-7 rounded-lg border-0 bg-tertiary px-3 text-[13px] font-medium leading-5 text-primary shadow-none";

export const TRAINER_HUB_QUIET_FIELDS_CLASS = "trainer-quiet-fields";

/** Dense UI copy (~13 px), stable across breakpoints — Claude-style chrome. */
export const TRAINER_HUB_UI_TEXT_CLASS = "text-[13px] leading-5 tracking-[-0.01em]";

export const TRAINER_HUB_MUTED_TEXT_CLASS = "text-[13px] leading-5 text-tertiary";

/** Inline text links on light hub surfaces — WCAG AA on white / #f7f8fa. */
export const TRAINER_HUB_TEXT_LINK_CLASS =
  "font-medium text-[#9A6700] no-underline hover:text-[#7A5200]";

/** Facility list is the trainer list standard: 13 px rows, quaternary header, hairline dividers. */
export const TRAINER_HUB_LIST_HEADER_ROW_CLASS =
  "hidden bg-secondary sm:grid sm:items-center sm:gap-4 sm:px-6 sm:py-2";

export const TRAINER_HUB_LIST_HEADER_CELL_CLASS = "text-xs font-semibold text-quaternary";

export const TRAINER_HUB_LIST_ROW_CLASS =
  "grid grid-cols-1 gap-0.5 px-4 py-3 transition-colors duration-200 hover:bg-[#f7f7f7] sm:items-center sm:gap-4 sm:px-6";

export const TRAINER_HUB_LIST_PRIMARY_CLASS =
  "font-medium text-primary " + TRAINER_HUB_UI_TEXT_CLASS;

/** In-page section headings (below page title). */
export const TRAINER_HUB_SECTION_TITLE_CLASS =
  "text-base font-medium tracking-[-0.01em] text-primary";

/** Page titles: semibold, tight tracking (not heavy display bold). */
export const TRAINER_HUB_PAGE_TITLE_CLASS =
  "font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-primary sm:text-2xl";

/** Page body copy on white canvas. */
export const TRAINER_HUB_BODY_TEXT_CLASS = "text-sm leading-5 text-secondary sm:text-[15px] sm:leading-6";

/** Hero banner tagline — size/leading only; always set color (e.g. text-white/90) on the overlay. */
export const TRAINER_HUB_HERO_TAGLINE_CLASS = "text-sm leading-5 sm:text-[15px] sm:leading-6";

/** Filter row: inline label + control in one pill. */
export const TRAINER_HUB_FILTER_PILL_CLASS =
  "inline-flex h-8 max-w-full min-h-8 items-center gap-1.5 rounded-full border-0 bg-tertiary px-3 shadow-none";

export const TRAINER_HUB_FILTER_LABEL_CLASS =
  "shrink-0 font-normal text-tertiary " + TRAINER_HUB_UI_TEXT_CLASS;

export const TRAINER_HUB_FILTER_INNER_SELECT_CLASS =
  "max-w-[min(16rem,70vw)] min-w-0 cursor-pointer appearance-none border-0 bg-transparent pr-4 font-medium text-primary outline-none " +
  TRAINER_HUB_UI_TEXT_CLASS;

export const TRAINER_HUB_FILTER_INNER_INPUT_CLASS =
  "min-w-0 flex-1 border-0 bg-transparent font-medium text-primary outline-none placeholder:font-normal placeholder:text-tertiary " +
  TRAINER_HUB_UI_TEXT_CLASS;

/** Buttons: full pill, 32 px, 13 px medium — matches Claude dashboard controls. */
export const TRAINER_HUB_BUTTON_BASE_CLASS =
  "h-8! min-h-8! max-h-8 px-3.5 py-0! text-[13px] leading-5 font-medium";

export const TRAINER_HUB_BUTTON_PRIMARY_CLASS = [
  TRAINER_HUB_BUTTON_BASE_CLASS,
  "!rounded-full !bg-brand-solid !text-primary !shadow-none !ring-0 before:!hidden",
  "hover:!bg-brand-600 active:!bg-brand-600 active:!brightness-95 focus-visible:!bg-brand-600",
].join(" ");

export const TRAINER_HUB_BUTTON_SECONDARY_CLASS = [
  TRAINER_HUB_BUTTON_BASE_CLASS,
  "!rounded-full !bg-tertiary !text-primary !shadow-none !ring-0 hover:!bg-black/[0.06] disabled:!opacity-40",
].join(" ");

/** Detail dialogs: light overlay, hairline panel, 13 px rows. */
export const TRAINER_HUB_DIALOG_OVERLAY_CLASS = "!bg-black/40 !backdrop-blur-none";

export const TRAINER_HUB_DIALOG_PANEL_CLASS =
  "!max-w-lg !rounded-xl !border !border-black/10 !bg-white !shadow-[0_8px_28px_rgba(0,0,0,0.08)]";

export const TRAINER_HUB_DIALOG_TITLE_CLASS =
  "text-[17px] font-medium leading-6 tracking-[-0.02em] text-primary";

export const TRAINER_HUB_DIALOG_LABEL_CLASS = "font-normal text-tertiary " + TRAINER_HUB_UI_TEXT_CLASS;

export const TRAINER_HUB_DIALOG_VALUE_CLASS = "font-medium text-primary " + TRAINER_HUB_UI_TEXT_CLASS;

/** Claude list dropdown: white, 12 px, hairline, soft shadow. */
export const TRAINER_HUB_DROPDOWN_PANEL_CLASS =
  "z-50 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_8px_28px_rgba(0,0,0,0.08)] outline-hidden";

/** Pins the action row to the bottom of the content column, not the window edge. */
export const TRAINER_HUB_FORM_BAR_CLASS =
  "pointer-events-none fixed inset-x-0 bottom-0 z-20 md:left-64";

/** Same width and gutters as the form (`max-w-[992px]` + `px-6`), buttons on the right. */
export const TRAINER_HUB_FORM_BAR_INNER_CLASS =
  "pointer-events-auto mx-auto flex w-full max-w-[992px] items-center justify-end gap-2 border-t border-secondary bg-white px-6 py-4";

export const TRAINER_HUB_MAIN_CLASS = [
  "mx-auto w-full",
  TRAINER_HUB_CONTENT_MAX_WIDTH_CLASS,
  TRAINER_HUB_PAGE_GUTTER_CLASS,
  TRAINER_HUB_PAGE_VERTICAL_CLASS,
].join(" ");

/** Section stack: 16 · 20 · 24 · 24 px */
export const TRAINER_HUB_SECTION_GAP_CLASS = "gap-4 sm:gap-5 lg:gap-6";

/** Claude list region: hairline frame around a table or an empty state. */
export const TRAINER_HUB_LIST_FRAME_CLASS =
  "overflow-hidden rounded-xl border border-black/10 bg-white";

/** Cards: 8 px, flat tertiary fill. */
export const TRAINER_HUB_CARD_RADIUS_CLASS = "rounded-lg";

export const TRAINER_HUB_CARD_SURFACE_CLASS = [
  TRAINER_HUB_CARD_RADIUS_CLASS,
  "bg-tertiary",
].join(" ");

/** Hero banner radius: 16 · 16 · 20 · 20 px */
export const TRAINER_HUB_HERO_RADIUS_CLASS = "rounded-2xl lg:rounded-[20px]";

/** Card / panel inner padding: 16 · 20 · 24 · 24 px */
export const TRAINER_HUB_CARD_PADDING_CLASS = "p-4 sm:p-5 lg:p-6";

/** Hero title: 24 · 28 · 30 · 32 px */
export const TRAINER_HUB_HERO_TITLE_CLASS =
  "text-[24px] leading-tight font-semibold tracking-[-0.02em] sm:text-[28px] lg:text-[30px] min-[1440px]:text-[32px]";

/** @deprecated Use TRAINER_HUB_* — kept for incremental migration */
export const MOJE_WARSZTATY_CONTENT_MAX_WIDTH_CLASS = TRAINER_HUB_CONTENT_MAX_WIDTH_CLASS;
export const MOJE_WARSZTATY_PAGE_GUTTER_CLASS = TRAINER_HUB_PAGE_GUTTER_CLASS;
export const MOJE_WARSZTATY_PAGE_VERTICAL_CLASS = TRAINER_HUB_PAGE_VERTICAL_CLASS;
export const MOJE_WARSZTATY_MAIN_CLASS = TRAINER_HUB_MAIN_CLASS;
export const MOJE_WARSZTATY_SECTION_GAP_CLASS = TRAINER_HUB_SECTION_GAP_CLASS;
export const MOJE_WARSZTATY_CARD_RADIUS_CLASS = TRAINER_HUB_CARD_RADIUS_CLASS;
export const MOJE_WARSZTATY_CARD_SURFACE_CLASS = TRAINER_HUB_CARD_SURFACE_CLASS;
export const MOJE_WARSZTATY_HERO_RADIUS_CLASS = TRAINER_HUB_HERO_RADIUS_CLASS;
export const MOJE_WARSZTATY_CARD_PADDING_CLASS = TRAINER_HUB_CARD_PADDING_CLASS;
export const MOJE_WARSZTATY_HERO_TITLE_CLASS = TRAINER_HUB_HERO_TITLE_CLASS;
export const MOJE_WARSZTATY_BODY_TEXT_CLASS = TRAINER_HUB_BODY_TEXT_CLASS;