import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";

export const NOT_FOUND_MESSAGE = "Nie znaleziono.";
export const REPORT_SAVE_FAILED = "Nie udało się zapisać.";
export const REPORT_OFFLINE_MESSAGE = "Brak połączenia. Zapis nie doszedł.";
export const STALE_VERSION_MESSAGE =
  "Ten szkic zmieniono w innej karcie. Wczytaj ponownie.";
export const SUBMITTED_SUCCESS_MESSAGE =
  "Raport złożony. Poprawki przyjmuje Fundacja poza panelem.";
export const FILE_TYPE_MESSAGE = "Dozwolone: PDF, JPG, PNG do 10 MB.";
export const FILE_UPLOAD_RETRY_MESSAGE =
  "Nie udało się wgrać pliku. Wybierz plik ponownie.";
export const KF_FILE_REMOVED_MESSAGE =
  "Plik potwierdzenia został usunięty, bo zlecenie KF go nie używa.";
export const COMPANY_REMINDER_MESSAGE = "Uzupełnij profil firmy.";
export const LICENCE_UNAVAILABLE_MESSAGE = "Kwota niedostępna";
export const UPLOAD_HINT =
  "W pliku nie umieszczaj danych identyfikujących dziecko.";
export const HOURS_LABEL =
  "Liczba godzin (1 godzina = lekcja 45 minut)";
export const CHILDREN_LABEL =
  "Podaj liczbę dzieci, które wzięły udział w warsztacie (bez imion i nazwisk).";
export const ZERO_MONTHLY_ACTION_LABEL = "Brak warsztatów w tym miesiącu";
export const ADD_WORKSHOP_LABEL = "Dodaj warsztat";
export const EDIT_WORKSHOP_LABEL = "Edytuj";
export const ZERO_REPORT_CHIP = "Zerowy";
export const WORKSHOPS_REPORT_CHIP = "Z warsztatami";
export const STAGE_MISSING_CHIP = "Brak";
export const STAGE_OPEN_CHIP = "Szkic";
export const STAGE_SUBMITTED_CHIP = "Złożony";
export const EMPTY_OBLIGATION_MONTHS = "Brak miesięcy obowiązku.";

export const RAPORTY_PAGE_TITLE = "Raporty";
export const RAPORTY_PAGE_SUBTITLE =
  "Miesięczne obowiązki raportowe — wybierz miesiąc i złóż raport.";
export const RAPORTY_YEAR_LABEL = "Rok";

export const MOJE_WARSZTATY_PAGE_TITLE = "Moje warsztaty";
export const MOJE_WARSZTATY_PAGE_SUBTITLE =
  "Lista warsztatów i szczegóły wpisów w wybranym roku.";
export const MOJE_WARSZTATY_TAB_MONTH = "Widok miesięczny";
export const MOJE_WARSZTATY_TAB_LIST = "Lista warsztatów";
export const MOJE_WARSZTATY_TAB_CALENDAR = "Kalendarz";
export const MOJE_WARSZTATY_LIST_TERMIN_HEADER = "Termin";
export const MOJE_WARSZTATY_LIST_MODEL_HEADER = "Model realizacji";
export const MOJE_WARSZTATY_LIST_STATUS_HEADER = "Stan wpisu";
export const MOJE_WARSZTATY_DETAIL_TITLE = "Szczegóły warsztatu";
export const MOJE_WARSZTATY_DETAIL_TERMIN = "Termin";
export const MOJE_WARSZTATY_DETAIL_FACILITY = "Placówka";
export const MOJE_WARSZTATY_DETAIL_PARTICIPANTS = "Uczestnicy";
export const MOJE_WARSZTATY_DETAIL_CONFIRMATION = "Potwierdzenie";
export const MOJE_WARSZTATY_DETAIL_STATUS = "Stan wpisu";
export const MOJE_WARSZTATY_CALENDAR_INTRO =
  "Zaznaczone dni to terminy planowanych lub przeprowadzonych warsztatów. Kliknij dzień z terminem, aby zobaczyć szczegóły.";
export const MOJE_WARSZTATY_CALENDAR_NO_DATES =
  "Brak wpisanych terminów w wybranym roku. Uzupełnij daty w raporcie miesiąca.";
export const MOJE_WARSZTATY_FILTERS_HEADING = "Filtry";
export const MOJE_WARSZTATY_DEFER_MONTHLY_SUBMIT_NOTICE =
  "Zapisz szkic warsztatu i wróć do listy. Złożenie raportu za miesiąc zrobisz później w Raportach.";

export function openReportForMonthButtonLabel(monthIso: string): string {
  const title = formatPolishMonthTitle(monthIso);
  const monthName = title.split(" ")[0] ?? title;
  return `Otwórz raport za ${monthName.toLowerCase()}`;
}

export const PULPIT_PAGE_TITLE = "Pulpit";
export const PULPIT_PROMO_TAGLINE =
  "Raport za ten miesiąc i to, co zostało do uzupełnienia.";
export const PULPIT_GREETING_PREFIX = "Dzień dobry";
export const PULPIT_MONTHLY_REPORT_LABEL = "Raport miesięczny";
export const PULPIT_YEAR_SUMMARY_HEADING = "Podsumowanie roku";
export const PULPIT_WORKSHOPS_SIDEBAR_TITLE = "Moje warsztaty";
/** @deprecated Per-hub taglines replaced the shared slogan on 2026-12-17. */
export const TRAINER_HUB_PROMO_TAGLINE = MOJE_WARSZTATY_PAGE_SUBTITLE;
/** @deprecated Use MOJE_WARSZTATY_PAGE_SUBTITLE */
export const MOJE_WARSZTATY_PROMO_TAGLINE = MOJE_WARSZTATY_PAGE_SUBTITLE;
export const PULPIT_WORKSHOPS_SEE_ALL = "Wszystkie";
export const PULPIT_WORKSHOPS_TODAY = "Dzisiaj";
export const PULPIT_WORKSHOPS_EMPTY = "Brak warsztatów w wybranym roku.";
export const PULPIT_FACILITY_GAP_HINT = "Uzupełnij wymagane dane placówki.";
export const PULPIT_OPEN_REPORT_ARROW_LABEL = "Otwórz raport →";
export const PULPIT_REPORT_HEADING_PREFIX = "Raport za";
export const PULPIT_STATUS_MISSING = "Brak raportu";
export const PULPIT_START_REPORT_LABEL = "Rozpocznij raport";
export const PULPIT_OPEN_REPORT_LABEL = "Otwórz raport";
export const PULPIT_OPEN_LABEL = "Otwórz";
export const PULPIT_GAPS_HEADING = "Do uzupełnienia";
export const PULPIT_GAPS_EMPTY = "Brak pozycji do uzupełnienia.";
export const PULPIT_EARLIER_MONTHS_LABEL = "Wcześniejsze miesiące bez raportu";
export const PULPIT_MISSING_MONTH_PREFIX = "Brak raportu za";
export const PULPIT_DRAFT_MONTH_PREFIX = "Szkic za";
export const PULPIT_FIELD_GAPS_PREFIX = "Brakuje:";
export const PULPIT_KPI_WORKSHOPS = "Warsztaty";
export const PULPIT_KPI_CHILDREN = "Dzieci";
export const PULPIT_KPI_FACILITIES = "Placówki";
export const PULPIT_KPI_WORKSHOPS_UNIT = "warsztatów";
export const PULPIT_KPI_CHILDREN_UNIT = "dzieci";
export const PULPIT_KPI_FACILITIES_UNIT = "placówek";

export const MOJE_WARSZTATY_YEAR_LABEL = "Rok";
export const MOJE_WARSZTATY_FACILITY_FILTER_LABEL = "Placówka";
export const MOJE_WARSZTATY_ALL_FACILITIES = "Wszystkie placówki";
export const MOJE_WARSZTATY_EMPTY_YEAR = "Brak warsztatów w wybranym roku.";
export const MOJE_WARSZTATY_EMPTY_YEAR_HINT =
  "Dodaj warsztat albo wybierz inny rok.";
export const RAPORTY_MONTH_EMPTY = "Brak warsztatów w tym miesiącu.";
export const RAPORTY_MONTH_EMPTY_HINT = "Dodaj warsztat albo złóż raport zerowy.";
export const MOJE_WARSZTATY_TILE_STATUS_TODO = "Do zaraportowania";
export const MOJE_WARSZTATY_TILE_STATUS_ZERO = "Bez warsztatów";
export const MOJE_WARSZTATY_FUTURE_MONTH = "Przyszły miesiąc";
export const MONTH_PICKER_TITLE = "Za który miesiąc?";
export const MONTH_PICKER_CONTINUE_LABEL = "Dalej";
export const MONTH_PICKER_INTRO = (year: number) =>
  `Rok ${year}. Wybierz miesiąc raportu dla nowego warsztatu.`;
export const NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER =
  "Nie ma otwartego miesiąca raportu. Wszystkie obowiązki są złożone albo miesiące jeszcze nie nadeszły.";
export const INSERT_NO_OPEN_OBLIGATION_MONTH_MESSAGE =
  "Nie ma otwartego miesiąca obowiązku. Nie można zapisać nowego warsztatu.";
export const FACILITY_WORKSHOPS_SECTION_TITLE = "Warsztaty w tej placówce";
export const FACILITY_WORKSHOPS_SEE_ALL_LABEL = "Zobacz wszystkie";
export const INCOMPLETE_FACILITY_ADD_WORKSHOP_HELPER =
  "Placówka jest niekompletna. Możesz dodać warsztat i zapisać szkic. Złożenie raportu będzie zablokowane, dopóki nie uzupełnisz wymaganych danych placówki.";

export const GAP_ADD_WORKSHOP_OR_ZERO =
  "dodaj warsztat lub wybierz brak warsztatów w tym miesiącu";
export const GAP_FILE_MESSAGE = "Brakuje pliku potwierdzenia.";
export const GAP_INCOMPLETE_FACILITY_SUFFIX = "jest niekompletna.";
export const GAP_TRUTH_DECLARATION =
  "Oświadczam, że dane w tym raporcie są zgodne z prawdą.";
export const TRUTH_CHECKBOX_LABEL = GAP_TRUTH_DECLARATION;
export const TRUTH_CHECKBOX_HELP =
  "Zaznacz oświadczenie, aby przesłać raport.";
export const SUBMIT_DECLARATION_REQUIRED_MESSAGE =
  "Zaznacz oświadczenie, aby złożyć raport.";
export const INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE =
  "Uzupełnij wszystkie wymagane pola warsztatu przed złożeniem raportu.";
export const INCOMPLETE_FACILITY_SUBMIT_MESSAGE =
  "Uzupełnij wymagane dane placówki przed złożeniem raportu.";
export const ZERO_REPORT_HAS_WORKSHOPS_MESSAGE =
  "Nie można złożyć raportu zerowego, gdy w miesiącu są warsztaty.";
export const WORKSHOPS_REQUIRED_MESSAGE =
  "Dodaj warsztat lub wybierz raport zerowy przed złożeniem.";
export const SUBMIT_INVALID_KIND_MESSAGE =
  "Nie udało się złożyć raportu. Odśwież stronę i spróbuj ponownie.";
export const SUBMIT_UNEXPECTED_ERROR_MESSAGE =
  "Nie udało się złożyć raportu. Spróbuj ponownie lub skontaktuj się z administratorem.";
export const SUBMIT_DIALOG_TITLE = "Prześlij raport";
export const SUBMIT_DIALOG_PRIMARY_LABEL = "Prześlij raport";
export const SUBMIT_DIALOG_CANCEL_LABEL = "Anuluj";
export const SUBMIT_MONTH_BUTTON_LABEL = "Złóż raport";

export const WORKSHOP_SECTION_DATES_FACILITY = "Termin i placówka";
export const WORKSHOP_SECTION_MODEL_FUNDING = "Model i finansowanie";
export const WORKSHOP_SECTION_PARTICIPANTS = "Uczestnicy";
export const WORKSHOP_SECTION_DESCRIPTION = "Opis";
export const WORKSHOP_SECTION_FILE = "Plik potwierdzenia";

export const WORKSHOP_DATE_START_LABEL = "Data od";
export const WORKSHOP_DATE_END_LABEL = "Data do";
export const FACILITY_LABEL = "Placówka";
export const MODEL_LABEL = "Model";
export const FUNDING_SOURCE_LABEL = "Źródło finansowania";
export const FUNDING_DESCRIPTION_LABEL = "Opis źródła";
export const FOUNDATION_ORDER_NUMBER_LABEL = "Numer zlecenia Fundacji";
export const GROUPS_LABEL = "Liczba grup";
export const CLASSES_LABEL = "Klasy";
export const AGE_FROM_LABEL = "Wiek od";
export const AGE_TO_LABEL = "Wiek do";
export const CO_TRAINER_LABEL = "Współprowadzący";
export const COURSE_TEXT_LABEL = "Opis zajęć, obserwacje i wnioski";
export const CO_TRAINER_OPTIONAL_HINT = "nieobowiązkowe";

export const TIMING_ON_TIME_LABEL = "W terminie";
export const TIMING_LATE_LABEL = "Spóźniony";
export const TIMING_BACKLOG_LABEL = "Zaległy";
export const TIMING_LATE_TRAINER_MESSAGE =
  "Raport jest spóźniony. Złożenie jest nadal możliwe.";
export const TIMING_BACKLOG_TRAINER_MESSAGE =
  "Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami.";