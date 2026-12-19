export const ADMIN_READ_FAILED = "Nie udało się wczytać danych.";
export const ADMIN_RETRY_LABEL = "Spróbuj ponownie";
export const ADMIN_EMPTY_TRAINERS = "Brak trenerów.";
export const ADMIN_EMPTY_MONTH_DATA = "Brak danych tego miesiąca.";
export const ADMIN_FILTER_MISS = "Nic nie pasuje.";
export const ADMIN_CLEAR_FILTER = "Wyczyść filtr";
export const ADMIN_DRAFT_CELL_SENTENCE = "Szkic. Treść jest niewidoczna.";
export const ADMIN_OPEN_REPORT_LABEL = "Otwórz";
export const ADMIN_BLANK_COMPANY = "Profil bez nazwy firmy";
export const ADMIN_BLANK_CONTRACT_SETTLEMENT = "Profil bez danych rozliczeniowych";
export const ADMIN_BLANK_PROFILE_DATA = "Profil bez danych";
export const ADMIN_TRAINERS_SEARCH_PLACEHOLDER =
  "Szukaj po imieniu, nazwisku, firmie lub e-mailu…";
export const ADMIN_MATRIX_SHOW_ALL = "Pokaż wszystkich";
export const ADMIN_MATRIX_SHOW_PAGED = "Tryb stronicowany";

export function formatAdminTrainerTotalCount(count: number): string {
  if (count === 1) {
    return "1 trener";
  }
  return `${count} trenerów`;
}

export function formatAdminTrainerFilteredCount(shown: number, total: number): string {
  return `Wyświetlono ${shown} z ${total} trenerów`;
}
export const ADMIN_MATRIX_CAPTION =
  "Macierz miesięcy — trenerzy w wierszach, miesiące w kolumnach.";
export const ADMIN_PREV_PAGE = "Poprzednia";
export const ADMIN_NEXT_PAGE = "Następna";
export const ADMIN_COMMAND_MENU_TITLE = "Menu poleceń";
export const ADMIN_COMMAND_MENU_BUTTON = "Menu poleceń";
export const ADMIN_NAV_OVERVIEW = "Przegląd";
export const ADMIN_NAV_MATRIX = "Macierz";
export const ADMIN_NAV_TRAINERS = "Trenerzy";
export const ADMIN_NAV_FACILITIES = "Placówki";
export const ADMIN_NAV_EXPORT = "Eksport raportów";
export const ADMIN_EXPORT_SECTION_TITLE = "Eksport raportów";
export const ADMIN_EXPORT_SECTION_ID = "admin-export-heading";
export const ADMIN_EXPORT_SECTION_BODY =
  "Pobierz listę warsztatów albo zestawienie trenerów za wybrany miesiąc.";
export const ADMIN_EXPORT_NEEDS_MONTH = "Wybierz miesiąc, żeby pobrać plik.";
export const ADMIN_EXPORT_WORKSHOPS = "Pobierz listę warsztatów .xlsx";
export const ADMIN_EXPORT_SUMMARY = "Pobierz zestawienie trenerów .xlsx";
export const ADMIN_EXPORT_ROW_WORKSHOPS = "Lista warsztatów (.xlsx)";
export const ADMIN_EXPORT_ROW_SUMMARY = "Zestawienie trenerów (.xlsx)";
export const ADMIN_EXPORT_DOWNLOAD_LABEL = "Pobierz";
export const ADMIN_EXPORT_FAILED = "Nie udało się pobrać pliku.";
export const ADMIN_OVERVIEW_TITLE = "Przegląd miesiąca";
export const ADMIN_COUNT_DRAFT = "Szkic";
export const ADMIN_COUNT_SUBMITTED = "Złożony";
export const ADMIN_COUNT_MISSING = "Brak";