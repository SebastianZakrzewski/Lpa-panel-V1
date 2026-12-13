# Plan discovery biznesowego — Life Plan Academy (LPA)

| Pole | Wartość |
| --- | --- |
| Status dokumentu | Plan pytań i ryzyk. Nie jest product briefem, PRD ani zakresem funkcji. |
| Data | 2026-12-13 |
| Rola | Mary, Business Analyst (`bmad-agent-analyst`) |
| Podstawa | Wyłącznie pliki w tym repozytorium, gałąź `main` w commicie `6e60683` (merge PR #1) |
| Inicjatywa BMad | Brak. `tickets.py` zwraca `no active initiative`. Dokument leży luzem w `_bmad-output/discovery/`, zgodnie z regułą dokumentów sprzed zobowiązania do zakresu. |
| Poza tym dokumentem | Opis funkcji, architektura, schemat danych i implementacja. Powstaną dopiero po odpowiedziach stron i po zgodzie właściciela tam, gdzie wymagają jej reguły projektu. |

## Wniosek

Repozytorium nie opisuje produktu. Opisuje środowisko planowania i trzy zdania o tym, kto dla kogo buduje platformę. Na tej podstawie nie da się uczciwie napisać product briefu ani PRD: brakuje problemu, użytkowników, przebiegu pracy, danych, granic v1 i definicji sukcesu.

Najsilniejszy kontrargument brzmi: skoro README nazywa LPA „platformą edukacyjną” i „panelem”, można od razu naszkicować brief. Ten kontrargument pada, bo szablon briefu wymaga, żeby zamawiający znał pomysł, odbiorcę i cel. Tych trzech rzeczy w repozytorium nie ma. Brief napisany teraz musiałby je wymyślić.

**Reguła przejścia dalej:** gdy Fundacja Kamińskiego własnymi słowami poda problem, grupy użytkowników i obserwowalny wynik pierwszej wersji, wniosek „za wcześnie na brief” odpada. Do tego momentu jedynym produktem discovery jest lista pytań poniżej.

Oznaczenia użyte w dokumencie:

- **Fakt** — zdanie ma cytat albo ścieżkę pliku w tym repozytorium.
- **Założenie do weryfikacji** — wniosek z faktu, który może być fałszywy. Nie jest ustaleniem.
- **P0** — bez odpowiedzi product brief byłby fikcją.
- **P1** — potrzebne przed PRD, nie blokuje pierwszego briefu, jeśli P0 są domknięte.
- **P2** — doprecyzowanie po kierunku v1.

---

## 1. Co wiemy na pewno

### Tożsamość przedsięwzięcia

| Fakt | Źródło |
| --- | --- |
| Nazwa projektu w konfiguracji BMad to **Life Plan Academy**, nie nazwa katalogu roboczego. | `_bmad/custom/config.toml` (`project_name`); `AGENTS.md` (sekcja „Conventions that differ from defaults”); resolver konfiguracji zwraca `core.project_name` = `Life Plan Academy`. Bazowy `_bmad/config.toml` ma jeszcze `project_name = "workspace"` i jest nadpisany plikiem custom. |
| Skrót używany w dokumentach to **LPA**. | `README.md`, `AGENTS.md`, `_bmad/custom/rules.toml` |
| README nazywa repozytorium **panelem**: „Life Plan Academy — panel (LPA)”. Nazwa katalogu git to `Lpa-panel-V1`. | `README.md` (nagłówek); remote `SebastianZakrzewski/Lpa-panel-V1` |
| LPA jest **platformą edukacyjną** dla **Fundacji Kamińskiego**, realizowaną przez **SellGenius**. Słowo „edukacyjna” występuje w README. `AGENTS.md` i `rules.toml` mówią tylko „platforma”, bez przymiotnika. | `README.md`; `AGENTS.md` (sekcja „Orientacja”); `_bmad/custom/rules.toml` (`lpa-language`) |
| Forma prawna SellGenius, dane rejestrowe Fundacji i osoby reprezentujące obie strony **nie występują** w repozytorium. | Przeszukanie plików projektu poza skillami BMad: brak innych wzmianek o stronach |

### Faza repozytorium

| Fakt | Źródło |
| --- | --- |
| Repozytorium jest w fazie **bootstrapu inżynierskiego**: środowisko BMad v7, **bez zaimplementowanej aplikacji**. | `AGENTS.md`; `README.md` („bez jeszcze zaimplementowanej aplikacji”) |
| Poza mechanizmem BMad w drzewie plików produktu są tylko: `README.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `skills-lock.json`, `_bmad/config.toml`, `_bmad/custom/*`, `_bmad-output/README.md`. Nie ma kodu aplikacji, schematu danych, testów produktu ani opisu procesów. | `git ls-tree` na `6e60683` |
| `_bmad-output/` zawiera wyłącznie README katalogu. Nie ma briefu, PRD, badań, notatek z warsztatu ani ticketów. | `_bmad-output/README.md`; brak `core.active_initiative`; `uv run _bmad/method/scripts/tickets.py --project-root . status` → `no active initiative` |
| Katalog wyników BMad jest ustawiony na `{project-root}/_bmad-output`. Topologia repozytorium metodologii: **monorepo** (chodzi o położenie `_bmad/` i `_bmad-output/` w korzeniu, nie o architekturę przyszłej aplikacji). | `_bmad/config.toml`; `AGENTS.md` |
| `design_system` w konfiguracji BMad jest pusty. | `_bmad/config.toml` (`modules.core-tools.design_system = ""`) |

### Metoda pracy zapisana w repo

| Fakt | Źródło |
| --- | --- |
| Zainstalowane są **BMad Core Tools 7.2.1** i **Method (BMM) 7.2.1**. Skille są przypięte do commitu `5b9138e610fb5f9d16e302b4be3f5f031f440864` repozytorium `bmad-code-org/BMAD-METHOD`. | `README.md`; `skills-lock.json`; commit `016536d` |
| Skille są dla Cursor i Codex (`.agents/skills/`) oraz Claude Code (`.claude/skills/` jako symlinki). | `README.md`; `AGENTS.md` |
| Język komunikacji i artefaktów w `_bmad-output/` to **polski**. | `_bmad/custom/rules.toml`; `AGENTS.md` |
| Repozytorium git jest źródłem prawdy. Dokumentacja planistyczna ma być zgodna z decyzjami i kodem. | `rules.toml` (`lpa-governance`); `AGENTS.md` |
| Zmiany architektury, bezpieczeństwa, schematu bazy i wdrożeń produkcyjnych wymagają **wyraźnej zgody właściciela projektu**. Właściciel nie jest nazwany. | `rules.toml`; `AGENTS.md` |
| Preferowana jest minimalna, poprawna złożoność. | `rules.toml`; `AGENTS.md` |
| Gałąź domyślna to `main`. Prace funkcjonalne mają iść na gałęzie `cursor/<opis>-1aaf` i PR do `main`, o ile właściciel nie ustali inaczej. Widoczności repozytorium nie wolno zmieniać bez polecenia właściciela. | `AGENTS.md` (sekcja „Policy”) |
| Sekretów, `.env` i `node_modules/` nie wolno commitować. `.env.example` jest dozwolony przez `.gitignore`, ale **pliku nie ma** w drzewie. | `AGENTS.md`; `.gitignore` |
| Licencja kodu aplikacji LPA jest **do ustalenia przez właściciela**. Komponenty BMad Method są na licencji MIT. | `README.md` (sekcja „Licencja projektu”) |
| Repo **nie zależy od Grok Bot**. | `AGENTS.md` |
| Wymagane narzędzia opisane w README i `AGENTS.md`: Node.js 22+, npm, uv, Git. | `README.md`; `AGENTS.md` |
| Historia produktu w git: `95b569f` (initial commit, sam README), `9d587f4` (minimalny `.gitignore`), `016536d` (środowisko BMad), `6e60683` (merge PR #1). Współautor commitów: `SebastianZakrzewski`. To jest fakt o historii git, nie opis roli biznesowej. | `git log` |

### Czego w repozytorium nie ma — i dlatego nie wolno tego dopisywać jako faktu

Nie ma: problemu do rozwiązania, opisu użytkowników, ról, procesów, listy danych, podstawy prawnej przetwarzania, integratorów, budżetu, terminu, kryteriów sukcesu, zakresu v1, listy funkcji, wyboru technologii aplikacji, umowy, oferty, statutu Fundacji ani materiałów z rozmów. `.gitignore` wymienia ścieżki przyszłego buildu (`.next/`, `dist/`, `build/`, `out/`, `coverage/`) z komentarzem „gdy powstaną”. To rezerwacja ignore, nie decyzja o stosie.

---

## 2. Pytania do Fundacji Kamińskiego i do SellGenius

Pytania są pogrupowane tak, jak ma wyglądać discovery. Przy każdym jest adresat i priorytet. Odpowiedź „jeszcze nie wiemy” jest pełnoprawna i zamyka pytanie jako lukę, a nie jako milczącą zgodę.

### Cel

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-CEL-01 | P0 | Fundacja | Jaki konkretny problem Fundacja chce zdjąć z ludzi albo z własnej pracy? Opiszcie sytuację dzisiejszą: co się dzieje, gdy LPA nie istnieje. |
| Q-CEL-02 | P0 | Fundacja | Co w waszym języku znaczy „platforma edukacyjna” z README: program dla uczestników, narzędzie pracy zespołu Fundacji, publikacja treści, coś innego? Jedno zdanie, bez listy funkcji. |
| Q-CEL-03 | P0 | Fundacja i SellGenius | Jaki wynik ma dowieźć pierwsza wersja, jednym zdaniem zamawiającego? Czego ta wersja świadomie nie robi? |
| Q-CEL-04 | P0 | Fundacja | LPA zastępuje coś, co już działa (nawet w arkuszach i mailu), czy otwiera nowy program, którego jeszcze nie ma? |
| Q-CEL-05 | P1 | SellGenius | Jaki jest mandat SellGenius: sama realizacja po koncepcji Fundacji, współtworzenie koncepcji, czy także prowadzenie produktu po starcie? Gdzie jest to zapisane (umowa, oferta, ustalenie ustne)? |
| Q-CEL-06 | P2 | Fundacja | Jak LPA ma się do pozostałej działalności Fundacji: osobny program, zaplecze istniejącego programu, czy coś, czego nazwy jeszcze nie ma w tym repozytorium? |

### Użytkownicy i role

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-UZY-01 | P0 | Fundacja | Kto ma z tego korzystać w pierwszej wersji? Wymieńcie grupy ludzi własnymi nazwami. Przy każdej grupie: czy są wśród nich osoby poniżej 18. roku życia. |
| Q-UZY-02 | P0 | Fundacja | Kto po stronie Fundacji mówi „to budujemy” i kto odbiera kolejne etapy? Imię i rola, nie nazwa całej organizacji. |
| Q-UZY-03 | P0 | SellGenius | Kto po stronie SellGenius odpowiada za treść ustaleń produktowych, a kto za dostawę? Czy to ta sama osoba? |
| Q-UZY-04 | P1 | Fundacja | Które grupy tylko korzystają, które wprowadzają dane o innych, a które mają widzieć całość? |
| Q-UZY-05 | P1 | Fundacja | Jaka jest skala pierwszej grupy: rząd wielkości ludzi i czy to stały zespół, czy nabór, który się kończy. |
| Q-UZY-06 | P1 | Obie strony | Czy konto `SebastianZakrzewski` na GitHubie jest właścicielem projektu w sensie zgody wymaganej przez `AGENTS.md`, czy tylko kontem technicznym repozytorium? |
| Q-UZY-07 | P2 | Fundacja | Czy oprócz uczestników i zespołu Fundacji jest ktoś trzeci (opiekun, szkoła, darczyńca, partner), kto ma coś widzieć albo zatwierdzać? |

### Procesy

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-PRO-01 | P0 | Fundacja | Opiszcie jeden prawdziwy przebieg od początku do końca, który pierwsza wersja ma udźwignąć. Jeśli takiego przebiegu jeszcze nie ma, napiszcie to wprost. |
| Q-PRO-02 | P1 | Fundacja | Które kroki tego przebiegu zostają poza systemem (telefon, spotkanie, papier), a które mają w nim zostać ślad? |
| Q-PRO-03 | P1 | Fundacja | Czym ten przebieg jest robiony dzisiaj: arkusz, poczta, komunikator, inny program, głowa prowadzącego? |
| Q-PRO-04 | P1 | SellGenius | Czy SellGenius widziało ten przebieg na żywo, czy zna go tylko z opisu? |
| Q-PRO-05 | P2 | Fundacja | Jakie wyjątki są zwyczajne (rezygnacja, nieobecność, zmiana grupy, pomyłka w danych) i kto je dziś ogarnia? |

### Dane i RODO

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-DANE-01 | P0 | Fundacja | Kto ma być administratorem danych osobowych? Czy SellGenius ma być podmiotem przetwarzającym? Czy jest albo będzie umowa powierzenia? |
| Q-DANE-02 | P0 | Fundacja | Jakie kategorie danych są niezbędne, żeby przebieg z Q-PRO-01 w ogóle zadziałał? W szczególności: dane dzieci, dane opiekunów, zdrowie, orzeczenia, wizerunek, dane szczególne. |
| Q-DANE-03 | P0 | Fundacja | Jaka jest podstawa prawna przetwarzania dla każdej kategorii z Q-DANE-02? Jeśli uczestnikiem może być dziecko: kto wyraża zgodę i jak jest ona zbierana dzisiaj? |
| Q-DANE-04 | P1 | Fundacja i SellGenius | Gdzie dane mogą leżeć (Polska, EOG, poza EOG) i kto ma mieć do nich dostęp po starcie, w tym dostęp techniczny SellGenius. |
| Q-DANE-05 | P1 | Fundacja | Jak długo dane mają żyć, kto może żądać kopii albo usunięcia i kto w Fundacji to obsługuje. |
| Q-DANE-06 | P2 | Fundacja | Czy treści (scenariusze, nagrania, materiały) są utworami Fundacji, uczestników czy osób trzecich i na jakiej zasadzie wolno je umieszczać w systemie? |

Pytania o dane są P0 także wtedy, gdy produkt wydaje się „tylko panelem do treści”. Słowo „edukacyjna” w README nie rozstrzyga, czy przetwarzane będą dane dzieci. Rozstrzyga je dopiero Q-UZY-01 i Q-DANE-02.

### Integracje

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-INT-01 | P0 | Fundacja i SellGenius | Z czym pierwsza wersja musi być połączona, żeby uznać ją za działającą: płatności, poczta, kalendarz, strona Fundacji, newsletter, CRM, narzędzie do spotkań, repozytorium treści, inne? Jeśli z niczym — potwierdźcie „zero integracji w v1”. |
| Q-INT-02 | P1 | Fundacja | Jakie istniejące konta i narzędzia Fundacji miałyby zostać podpięte i kto jest ich właścicielem (dostęp, umowa, faktura)? |
| Q-INT-03 | P1 | SellGenius | Które z połączeń z Q-INT-01 SellGenius już realizowało, a które są nowe i bez rozpoznanego dostawcy? |
| Q-INT-04 | P2 | Fundacja | Jak ludzie mają się logować, jeśli w ogóle mają mieć konta: zaproszenie mailem, konto założone przez zespół, zewnętrzny dostawca tożsamości? |
| Q-INT-05 | P2 | Fundacja | Czy ktoś spoza Fundacji (grantodawca, partner) ma dostawać raport albo eksport? Jaki i jak często? |

### Budżet i terminy

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-BUD-01 | P0 | Fundacja i SellGenius | Czy jest data, której nie wolno przesunąć? Co dokładnie ma wtedy działać, a co może być później? |
| Q-BUD-02 | P0 | Fundacja i SellGenius | Jaki jest budżet albo widełki na pierwszą wersję i czy obejmują utrzymanie po starcie, czy tylko budowę? |
| Q-BUD-03 | P1 | Obie strony | Kto płaci za hosting, pocztę, domenę i ewentualne usługi obce po uruchomieniu i kto reaguje, gdy coś przestanie działać? |
| Q-BUD-04 | P1 | Fundacja | Czy jest rytm zewnętrzny (nabór, rok szkolny, grant, wydarzenie), od którego zależy data z Q-BUD-01? |
| Q-BUD-05 | P2 | Obie strony | Gdy termin, zakres i koszt wejdą w konflikt, co ustępuje jako pierwsze? |

### Sukces

| ID | Priorytet | Adresat | Pytanie |
| --- | --- | --- | --- |
| Q-SUK-01 | P0 | Fundacja | Po jakim obserwowalnym sygnale Fundacja powie, że pierwsza wersja się udała? Liczba, zachowanie ludzi albo zniknięcie konkretnej ręcznej pracy. Hasło nie wystarczy. |
| Q-SUK-02 | P0 | SellGenius | Po czym SellGenius uzna dostawę za odebraną i kto podpisuje odbiór po stronie Fundacji? |
| Q-SUK-03 | P1 | Fundacja | Jaki wynik byłby powodem, żeby nie budować dalej albo żeby zawęzić v1? |
| Q-SUK-04 | P1 | Fundacja | Czego w pierwszej wersji świadomie nie mierzycie? |
| Q-SUK-05 | P2 | Obie strony | Sukces pierwszej wersji jest przede wszystkim edukacyjny, operacyjny czy finansowy? Jedna odpowiedź prowadząca, reszta może być skutkiem ubocznym. |

**Bilans:** 39 pytań, w tym 16 o priorytecie P0, 15 o priorytecie P1 i 8 o priorytecie P2. Brief bez kompletu P0 z sekcji Cel, Użytkownicy, Dane oraz Q-PRO-01, Q-INT-01, Q-BUD-01, Q-BUD-02, Q-SUK-01 i Q-SUK-02 będzie oparty na założeniach, nie na materiale stron.

---

## 3. Wstępne hipotezy i założenia do weryfikacji

Każdy punkt jest **założeniem do weryfikacji**. Obala go odpowiedź wskazana w ostatniej kolumnie. Żadnego z nich nie wolno wklejać do briefu jako faktu.

| ID | Założenie do weryfikacji | Co je podsunęło (nie dowód) | Co je obala |
| --- | --- | --- | --- |
| Z-01 | SellGenius jest wykonawcą, a Fundacja Kamińskiego zamawiającym. | Sformułowanie „budowana przez SellGenius dla Fundacji Kamińskiego” (`AGENTS.md`) i „realizowana przez SellGenius” (`README.md`, `rules.toml`). Brak umowy w repo. | Q-CEL-05. Inny układ (wspólny produkt, grant, wolontariat techniczny) jest możliwy, dopóki strony go nie wykluczą. |
| Z-02 | Produkt jest greenfield: w tym repozytorium nie ma aplikacji do rozbudowy. | `AGENTS.md` i brak kodu produktu. To nie wyklucza systemu, który żyje gdzie indziej. | Q-CEL-04 i Q-PRO-03. Jeśli praca już idzie w innym narzędziu, discovery jest brownfieldem procesowym mimo pustego repo. |
| Z-03 | Słowo „panel” w tytule README i w nazwie `Lpa-panel-V1` oznacza aplikację, z której ludzie coś obsługują, a nie tylko zestaw dokumentów. | Nazwa. BMad jest zainstalowany „pod planowanie, wymagania, architekturę i delivery”, co pasuje do budowy oprogramowania, ale nie wybiera formy. | Q-CEL-02. Strona statyczna, kurs na istniejącym narzędziu albo sam porządek operacyjny bez aplikacji nadal mieszczą się w tym, co jest napisane. |
| Z-04 | „Edukacyjna” może oznaczać dane osób uczących się, w tym małoletnich, i wtedy RODO oraz zgoda opiekuna są na ścieżce krytycznej. | Samo słowo w `README.md`. Ani wiek, ani kategorie danych nie są podane. | Q-UZY-01 i Q-DANE-02. Jeśli użytkownikami są wyłącznie dorośli pracownicy Fundacji, ciężar RODO jest inny, ale nie znika. |
| Z-05 | Dwie nazwane strony mogą mieć dwie różne definicje „gotowe”. | W repozytorium są dwa podmioty i ani jednego kryterium odbioru. | Q-SUK-01 zestawione z Q-SUK-02. Jeśli odpowiedzi są zbieżne, założenie odpada. |
| Z-06 | Konto git `SebastianZakrzewski` jest właścicielem repozytorium, a niekoniecznie właścicielem projektu w sensie zgody z `rules.toml`. | Commity i remote. `AGENTS.md` mówi o właścicielu, nie podając osoby. | Q-UZY-02, Q-UZY-03, Q-UZY-06. |
| Z-07 | Wzorce `.next/`, `dist/`, `build/` w `.gitignore` nie są wyborem technologii. | Komentarz „Artefakty buildu aplikacji (gdy powstaną)”. | Osobna decyzja architektoniczna po zgodzie właściciela. Do tego czasu ignorować te ścieżki jako sygnał stosu. |
| Z-08 | Licencja MIT dotyczy komponentów BMad, nie kodu LPA, którego jeszcze nie ma. Kod LPA nie ma wybranej licencji. | `README.md`, sekcja licencji. | Ustalenie właściciela zapisane w repozytorium. Do tego czasu nie przyjmować MIT dla kodu aplikacji. |
| Z-09 | Brak `active_initiative` i pusty `_bmad-output/` (poza README) oznacza, że żadna decyzja produktowa nie została jeszcze zatwierdzona w źródle prawdy. | Resolver konfiguracji i `tickets.py`. | Pojawienie się artefaktu ze statusem uzgodnionym przez strony. Ten plan takiego statusu nie ma. |
| Z-10 | Skala i rytm (nabór, rok szkolny, grant) mogą narzucić termin mocniej niż sam budżet budowy. | Nic w repo tego nie potwierdza. To typowe dla programu edukacyjnego fundacji i właśnie dlatego jest tylko hipotezą. | Q-BUD-01 i Q-BUD-04. Jeśli Fundacja powie, że nie ma daty zewnętrznej, hipoteza odpada. |
| Z-11 | Pierwsza wersja może nie potrzebować żadnej integracji. | Brak listy systemów w repo. Równie dobrze integracja płatności albo strony może być warunkiem startu. | Q-INT-01. Dopóki nie padnie „zero integracji”, nie wolno planować v1 jako systemu zamkniętego. |
| Z-12 | Materiał biznesowy może istnieć poza repozytorium (oferta, umowa, strona Fundacji, notatki ze spotkań). | W repo go nie ma. To nie dowód, że nie istnieje u stron. | Prośba o wkład: cokolwiek strony uznają za obowiązujące, ma trafić do `_bmad-output/` albo zostać wprost odrzucone. Dopóki nie jest w git, nie jest źródłem prawdy projektu (`rules.toml`). |

---

## 4. Ryzyka i luki

### Luki

| Obszar | Stan w repozytorium | Skutek, jeśli iść dalej bez domknięcia |
| --- | --- | --- |
| Problem i cel | Jedno zdanie „platforma edukacyjna”, bez bólu i bez wyniku | Brief opisze nazwę, nie potrzebę. |
| Użytkownicy | Brak grup, ról i osoby decyzyjnej | Każdy kolejny dokument zgaduje odbiorcę. |
| Proces | Brak jednego przebiegu | Zakres funkcji nie ma kotwicy. |
| Dane i RODO | Brak administratora, kategorii, podstawy, retencji | Schemat bazy i hosting byłyby decyzją w ciemno, a reguły i tak wymagają zgody właściciela. |
| Integracje | Brak listy, także braku listy | Koszt i termin v1 są nieoszacowalne. |
| Budżet i termin | Brak liczb i dat | Nie da się odróżnić v1 od życzenia. |
| Sukces | Brak sygnału po stronie Fundacji i po stronie odbioru SellGenius | „Gotowe” będzie sporem, nie faktem. |
| Właściciel zgody | Rola jest, osoby nie ma | Nie wiadomo, kto może zatwierdzić architekturę, bezpieczeństwo, schemat i produkcję. |
| Licencja kodu LPA | „Do ustalenia” | Pierwszy kod aplikacji nie ma ram publikacji i własności. |
| Inicjatywa BMad | Nieustawiona | Kolejne artefakty nie mają kontenera `initiative-*`. Ten plan celowo leży luzem. |
| Materiał spoza git | Niezassany | Cokolwiek ustalono na spotkaniu, dla agentów i dla drugiej strony nie istnieje. |

### Ryzyka

1. **Brief-fikcja.** Najbliższe ryzyko procesowe: ktoś uzupełni product brief domyślnymi „uczestnikami, mentorami i kursami”, bo tak brzmi akademia. Tych ról w repozytorium nie ma. Każde takie słowo w kolejnym dokumencie bez cytatu odpowiedzi Fundacji jest błędem discovery.
2. **Dane dzieci potraktowane jako szczegół późniejszy.** Jeśli Q-UZY-01 potwierdzi małoletnich, Q-DANE-01–03 blokują nie tylko schemat, ale także decyzję, czy w ogóle zbierać te dane w v1. Odwrotnie: założenie, że dzieci na pewno są, też jest błędem (Z-04).
3. **Dwa podmioty, jeden dokument.** Fundacja i SellGenius mogą uznać różne rzeczy za sukces (Z-05). Artefakt w git bez wskazania, która strona go potwierdziła, wygląda jak decyzja, a nią nie jest.
4. **Nazwa „panel” zawęzi myślenie.** Zespół może odrzucić rozwiązanie „zostańmy przy narzędziu, które Fundacja już ma”, choć repo nie przesądza, że aplikacja jest właściwą odpowiedzią (Z-02, Z-03).
5. **Ignorowane ścieżki buildu odczytane jako stos.** Ktoś może przyjąć Next.js albo inny framework z `.gitignore` i zacząć architekturę. To łamie i fakty (Z-07), i próg zgody właściciela.
6. **Integracja odkryta po briefie.** Jedna obowiązkowa płatność, domena albo eksport dla grantodawcy potrafi zmienić v1 bardziej niż lista ekranów. Q-INT-01 jest P0 właśnie dlatego.
7. **Pusty właściciel przy wysokim progu zmian.** Reguła krytycznych zmian jest nieskuteczna, dopóki Q-UZY-06 nie wskaże osoby. Ktoś podpisze decyzję kontem git, a Fundacja uzna, że nikt jej nie pytał.
8. **Discovery tylko z repozytorium jest z definicji niekompletne.** Ten plan to mapa braków, nie obraz Fundacji. Traktowanie go jako wiedzy dziedzinowej powieli lukę.

---

## 5. Proponowana kolejność dalszych kroków BMad i potrzebne materiały

Kolejność wynika z pomocy metody (`analysis-skills`, `greenfield-vs-brownfield`, `altitudes`): przy pustym kliencie i pustym problemie nie zaczyna się od PRD. Wysokość dokumentu wybiera się po tym, co wiadomo, nie po tym, jak duży „wydaje się” projekt. Dziś nie wiadomo nawet, czy praca to jedna zdolność, czy kilka, więc kontener `initiative-*` byłby przedwczesny.

| Krok | Kiedy | Kto w BMad | Co powstaje | Materiały, bez których krok jest przedwczesny |
| --- | --- | --- | --- | --- |
| 1. Ten plan | Zrobione | Mary | Lista faktów, pytań P0–P2, założeń i ryzyk | Już zebrane z repo. Nie zastępuje odpowiedzi stron. |
| 2. Odpowiedzi i warsztat | Najpierw | Ludzie z Fundacji i SellGenius; zapis przez ingest | Notatka sesji w kształcie warsztatu discovery: cele, potrzeby (jako prośby, nie zakres), ograniczenia, wyłączenia, ryzyka, decyzje, pytania otwarte. Każda potrzeba z informacją, kto ją wypowiedział. | Odpowiedzi na pytania P0. Mile widziane: umowa lub oferta, opis programu własnymi słowami Fundacji, przykładowy dzisiejszy przebieg (nawet zdjęcie arkusza, po wycięciu danych osobowych). |
| 3a. Opportunity albo krótki brainstorm | Gdy po kroku 2 nadal nie wiadomo, czy problem warto rozwiązywać oprogramowaniem | Mary (`opportunity`, ewentualnie `bmad-brainstorming` / `bmad-forge-idea`) | Ocena, czy problem jest wart roboty, zanim powstanie opis rozwiązania | Materiał z kroku 2. Bez niego ten krok tylko multiplikuje Z-01–Z-04. |
| 3b. Product brief | Gdy Fundacja już wie, co chce, i P0 są odpowiedziane | Mary, szablon `brief` | 1–2 strony: problem, dla kogo, wynik v1, granica zakresu. Bez metryk i bez „przewagi”, których nie podano. | Q-CEL-01–04, Q-UZY-01–03, Q-PRO-01, Q-DANE-01–03, Q-INT-01, Q-BUD-01–02, Q-SUK-01–02. |
| 3c. PRFAQ | Zamiast albo przed briefem, gdy wkład jest duży, a strony nie są pewne, czy pomysł przeżyje krytykę | Mary, szablon `prfaq` | Komunikat „jakby już istniało” plus trudne pytania wewnętrzne | Ten sam komplet P0 oraz zgoda, że celem jest test pomysłu, nie start budowy. |
| 4. PRD inicjatywy | Dopiero gdy brief (albo PRFAQ) nazwie problem, użytkowników i granicę v1 **i** widać więcej niż jedną zdolność | John (`bmad-agent-pm`), cienki `prd` | Problem, non-goals, OKR warstwowe, wspólne pojęcia, macierz zdolności. Bez wymagań ekranowych. | Zatwierdzony brief. P1 z procesów, ról, danych, integracji i utrzymania. Osoba uprawniona do akceptacji (Q-UZY-02). |
| 5. UX albo architektura | Po PRD albo równolegle z nim, nie przed odpowiedziami o danych | Sally (`trigger-map`, `ux-system`), gdy produkt prowadzi doświadczenie; Winston (`arch-spine`) dla stosu, szwów, tożsamości i telemetrii | `DESIGN.md` / `EXPERIENCE.md` albo cienki kręgosłup architektury | Zgoda właściciela na architekturę, bezpieczeństwo i schemat (`rules.toml`). Domknięte Q-DANE-01–04 i Q-INT-01. Pusty `design_system` oznacza, że systemu wizualnego jeszcze nie wniesiono. |
| 6. Epiki i historie | Gdy PRD wskaże zdolności | Sofia (`bmad-agent-po`) | `initiative-*` albo od razu `epic-*`, jeśli całość mieści się w jednej zdolności | PRD albo, przy jednej zdolności, brief wystarczająco ostry, żeby nie zakładać inicjatywy na wyrost. |
| 7. Pierwsza zmiana w kodzie | Gdy istnieje historia i zgoda na budowę | `bmad-build` | Kod aplikacji, którego dziś nie ma | Osobna decyzja. Ten plan jej nie wnioskuje. |

Krok 3 ma trzy warianty świadomie. Wybór należy do stron po kroku 2, nie do tego dokumentu:

- problem nadal mglisty → 3a;
- strony wiedzą, co chcą, i chcą to wyostrzyć → 3b;
- strony boją się zbudować złą rzecz przy dużym zobowiązaniu → 3c.

PRD (krok 4) nie startuje z tego planu. Metoda oddaje PRD Johnowi dopiero wtedy, gdy analiza przed zobowiązaniem da mu problem, odbiorcę i granicę. Dziś te trzy pola są puste.

### Materiały do dostarczenia, zbiorczo

Od Fundacji Kamińskiego: odpowiedzi P0 własnymi słowami, nazwa osoby decyzyjnej, jeden rzeczywisty przebieg, kategorie danych i czy dotyczą dzieci, data albo jej brak, sygnał sukcesu.

Od SellGenius: mandat (co jest w umowie, a co jest interpretacją), osoba od ustaleń produktowych, odpowiedź czy Q-SUK-02 ma już kryterium odbioru, oraz wkład zewnętrzny, który ma obowiązywać (oferta, notatki), albo wprost „nic poza repo nie obowiązuje”.

Do repozytorium, zanim powstanie brief: notatka z kroku 2 wrzucona do `_bmad-output/` (ingest warsztatu). Ustalenie spoza git nie wchodzi do briefu.

### Czego ten plan nie uruchamia

Nie uruchamia projektowania systemu, listy funkcji, modelu danych, wyboru hostingu ani implementacji. Nie ustawia `active_initiative`. Nie zmienia licencji, `AGENTS.md` ani konfiguracji BMad.
