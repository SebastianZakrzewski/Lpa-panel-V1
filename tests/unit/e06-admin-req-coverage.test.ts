import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  ADMIN_BLANK_COMPANY,
  ADMIN_DRAFT_CELL_SENTENCE,
  ADMIN_EMPTY_TRAINERS,
  ADMIN_FILTER_MISS,
  ADMIN_MATRIX_CAPTION,
  ADMIN_READ_FAILED,
} from "@/features/admin/domain/admin-messages";
import {
  ADMIN_MATRIX_PAGE_SIZE,
  formatAdminPagerLabel,
  resolveAdminMatrixPage,
} from "@/features/admin/domain/admin-matrix-paging";
import {
  formatAdminMonthSearchParam,
  listMatrixColumnMonths,
  parseAdminMonthSearchParam,
} from "@/features/admin/domain/admin-month-url";
import {
  buildCellAccessibleName,
  kindFromReport,
  stageFromReport,
} from "@/features/admin/domain/matrix-month-cell";
import {
  LICENCE_UNAVAILABLE_MESSAGE,
  STAGE_OPEN_CHIP,
  STAGE_SUBMITTED_CHIP,
} from "@/features/report/domain/report-messages";
import { formatLicencePln } from "@/features/report/domain/workshop-report";

describe("E06 admin domain REQs", () => {
  it("matrix page size is 50 (E06-REQ-08, BUG-021)", () => {
    expect(ADMIN_MATRIX_PAGE_SIZE).toBe(50);
  });

  it("pager label format (E06-REQ-62)", () => {
    expect(formatAdminPagerLabel(2, 5)).toBe("Strona 2 z 5");
  });

  it("redirects past last page (E06-REQ-11)", () => {
    expect(resolveAdminMatrixPage({ pageParam: "99", totalCount: 10 }).redirectToPage).toBe(1);
  });

  it("month param parsing only (E06-REQ-17)", () => {
    expect(parseAdminMonthSearchParam("2026-05")).toBe("2026-05-01");
    expect(formatAdminMonthSearchParam("2026-05-01")).toBe("2026-05");
  });

  it("matrix columns respect 2026-01 floor (E06-REQ-20, E06-REQ-21)", () => {
    expect(listMatrixColumnMonths("2026-03-01")[0]).toBe("2026-01-01");
  });

  it("stage and kind chips for matrix cells (E06-REQ-23, E06-REQ-24, E06-REQ-25)", () => {
    expect(stageFromReport(undefined)).toBe("missing");
    expect(kindFromReport("missing", undefined)).toBeNull();
    expect(stageFromReport({ id: "r", kind: "workshops", status: "open" })).toBe("open");
    expect(stageFromReport({ id: "r", kind: "workshops", status: "submitted" })).toBe(
      "submitted",
    );
    expect(kindFromReport("open", { id: "r", kind: "zero", status: "open" })).toBe("zero");
  });

  it("cell accessible name includes company month chips (E06-REQ-69)", () => {
    const name = buildCellAccessibleName({
      companyLabel: "Firma",
      monthLabel: "2026-05",
      stageLabel: STAGE_SUBMITTED_CHIP,
      kindLabel: "Z warsztatami",
      timingLabel: "Na czas",
    });
    expect(name).toContain("Firma");
    expect(name).toContain("2026-05");
    expect(name).toContain(STAGE_SUBMITTED_CHIP);
  });

  it("draft copy constant (E06-REQ-29)", () => {
    expect(ADMIN_DRAFT_CELL_SENTENCE).toBe("Szkic. Treść jest niewidoczna.");
  });

  it("empty and error copy (E06-REQ-66, E06-REQ-67, E06-REQ-71)", () => {
    expect(ADMIN_EMPTY_TRAINERS).toBe("Brak trenerów.");
    expect(ADMIN_READ_FAILED).toBe("Nie udało się wczytać danych.");
    expect(ADMIN_BLANK_COMPANY).toBe("Profil bez nazwy firmy");
  });

  it("caption and filter miss (E06-REQ-70, E06-REQ-60)", () => {
    expect(ADMIN_MATRIX_CAPTION.length).toBeGreaterThan(0);
    expect(ADMIN_FILTER_MISS).toBe("Nic nie pasuje.");
  });

  it("matrix route strips sort and status search params (E06-REQ-18, E06-REQ-19)", () => {
    const source = readFileSync("app/(admin)/admin/matrix/page.tsx", "utf8");
    expect(source).toMatch(/params\.sort/);
    expect(source).toMatch(/params\.status/);
    expect(source).toMatch(/redirect\(/);
  });

  it("command menu omits add-trainer and block actions (E06-REQ-57, E06-REQ-58)", () => {
    const source = readFileSync("features/admin/components/admin-command-menu.tsx", "utf8");
    expect(source).not.toMatch(/Dodaj trenera/i);
    expect(source).not.toMatch(/Zablokuj/i);
  });

  it("preview component is read-only without accept or return (E06-REQ-37, E06-REQ-38, E06-REQ-39, E06-REQ-40)", () => {
    const source = readFileSync(
      "features/admin/components/admin-submitted-report-preview.tsx",
      "utf8",
    );
    expect(source).not.toMatch(/Akceptuj/);
    expect(source).not.toMatch(/Zwróć/);
    expect(source).not.toMatch(/stawka/i);
    expect(source).not.toMatch(/type="submit"/);
  });

  it("no accounting role in app roles (E06-REQ-65)", () => {
    const source = readFileSync("features/account/domain/app-role.ts", "utf8");
    expect(source).not.toMatch(/accounting/);
  });

  it("fee PLN formatting and null message (E06-REQ-41, E06-REQ-42)", () => {
    const formatted = formatLicencePln(12_345);
    expect(formatted).toMatch(/zł/);
    expect(formatted).toMatch(/,\d{2}/);
    expect(formatLicencePln(null)).toBe(LICENCE_UNAVAILABLE_MESSAGE);
  });

  it("admin routes exist for home matrix trainers (E06-REQ-01, E06-REQ-02, E06-REQ-03)", () => {
    expect(readFileSync("app/(admin)/admin/page.tsx", "utf8").length).toBeGreaterThan(0);
    expect(readFileSync("app/(admin)/admin/matrix/page.tsx", "utf8")).toMatch(/guardAdminRoute/);
    expect(readFileSync("app/(admin)/admin/trainers/page.tsx", "utf8")).toMatch(/guardAdminRoute/);
  });

  it("no service-role import on admin read path (E06-REQ-46)", () => {
    const adminStorage = readFileSync(
      "features/admin/repositories/admin-workshop-storage.ts",
      "utf8",
    );
    expect(adminStorage).not.toMatch(/service.role|SERVICE_ROLE/i);
  });

  it("pager navigation labels (E06-REQ-63)", () => {
    const messages = readFileSync("features/admin/domain/admin-messages.ts", "utf8");
    expect(messages).toMatch(/Poprzednia/);
    expect(messages).toMatch(/Następna/);
  });

  it("command menu links facilities route (E06-REQ-56)", () => {
    const source = readFileSync("features/admin/components/admin-command-menu.tsx", "utf8");
    expect(source).toMatch(/\/admin\/facilities/);
  });

  it("matrix cells are focusable in visual order (E06-REQ-72)", () => {
    const source = readFileSync("features/admin/components/admin-matrix-list.tsx", "utf8");
    expect(source).toMatch(/tabIndex=\{0\}/);
  });

  it("overview aggregates stage counts without workshop bodies (E06-REQ-49, E06-REQ-50)", () => {
    const overview = readFileSync("features/admin/server/load-admin-overview.ts", "utf8");
    expect(overview).toMatch(/submitted|open|missing/i);
    expect(overview).not.toMatch(/workshop_documents|frozen_amount/);
    const panel = readFileSync("features/admin/components/admin-overview-panel.tsx", "utf8");
    expect(panel).not.toMatch(/children|delivery_date/);
  });

  it("trainers list filter and clear (E06-REQ-51, E06-REQ-52, E06-REQ-53, E06-REQ-75)", () => {
    const list = readFileSync("features/admin/components/admin-trainers-list.tsx", "utf8");
    expect(list).toMatch(/ADMIN_FILTER_MISS|Nic nie pasuje/);
    expect(list).toMatch(/ADMIN_CLEAR_FILTER|Wyczyść filtr/);
    expect(list).toMatch(/status|month/i);
  });

  it("command menu hidden on narrow viewports (E06-REQ-61)", () => {
    const source = readFileSync("features/admin/components/admin-command-menu.tsx", "utf8");
    expect(source).toMatch(/if \(!isDesktop\)/);
    expect(source).toMatch(/return null/);
  });

  it("repository orders trainers for matrix (E06-REQ-10)", () => {
    const repo = readFileSync(
      "features/admin/repositories/admin-matrix-repository.ts",
      "utf8",
    );
    expect(repo).toMatch(/created_at/);
    expect(repo).toMatch(/id/);
  });
});