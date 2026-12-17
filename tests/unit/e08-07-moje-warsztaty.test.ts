import { CalendarDate } from "@internationalized/date";
import { describe, expect, it } from "vitest";

import {
  expandWorkshopDeliveryDates,
  highlightedDatesForWorkshops,
  workshopIdsOnCalendarDate,
} from "@/features/report/domain/moje-warsztaty-calendar";
import { mapWorkshopDetail } from "@/features/report/domain/moje-warsztaty-workshop-detail";
import {
  isMonthEditorRoute,
  buildMonthEditorHref,
  buildMojeWarsztatyHubHref,
  buildRaportyHubHref,
  legacyMonthsPathSearchToReports,
  parseMojeWarsztatyTab,
} from "@/features/report/domain/moje-warsztaty-routing";
import { openReportForMonthButtonLabel } from "@/features/report/domain/report-messages";
import {
  isMonthOpenForWorkshopAdd,
  listOpenMonthsForPicker,
  monthTileChipLabel,
  yearOptionsFromObligationAndWorkshops,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  filterWorkshopListRows,
  mapWorkshopListRow,
} from "@/features/report/domain/moje-warsztaty-workshop-list";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";

describe("E08-07 Moje warsztaty domain", () => {
  const now = new Date("2026-05-15T12:00:00+02:00");
  const obligation = new Set(["2026-03-01", "2026-04-01", "2026-05-01"]);
  const reports = new Map<string, { status?: string }>([
    ["2026-03-01", { status: "submitted" }],
    ["2026-04-01", { status: "open" }],
    ["2026-05-01", { status: undefined }],
  ]);

  it("workshops hub keeps list tab; calendar is stacked on the same page", () => {
    expect(parseMojeWarsztatyTab(undefined, "workshops")).toBe("list");
    expect(parseMojeWarsztatyTab("calendar", "workshops")).toBe("list");
    expect(buildMojeWarsztatyHubHref({ year: 2026, tab: "list", workshopId: "abc" })).toBe(
      "/months?year=2026&workshop=abc",
    );
  });

  it("legacy /months query maps to /reports without list tab (E08-13)", () => {
    expect(legacyMonthsPathSearchToReports("")).toBeNull();
    expect(legacyMonthsPathSearchToReports("?tab=list")).toBeNull();
    expect(legacyMonthsPathSearchToReports("?month=2026-04")).toBe("/reports?month=2026-04");
    expect(legacyMonthsPathSearchToReports("?month=2026-04&newWorkshop=1")).toBe(
      "/reports?month=2026-04&newWorkshop=1",
    );
    expect(legacyMonthsPathSearchToReports("?tab=month&year=2026&month=2026-04")).toBe(
      "/reports?year=2026&tile=2026-04",
    );
    expect(legacyMonthsPathSearchToReports("?year=2026&month=2026-04")).toBe(
      "/reports?year=2026&tile=2026-04",
    );
  });

  it("returns every workshop id on a shared calendar day", () => {
    const day = new CalendarDate(2026, 5, 10);
    const ids = workshopIdsOnCalendarDate(
      [
        { id: "a", deliveryDate: "2026-05-10", deliveryEndDate: null },
        { id: "b", deliveryDate: "2026-05-10", deliveryEndDate: null },
      ],
      day,
    );
    expect(ids).toEqual(["a", "b"]);
  });

  it("calendar highlights each delivery day in a range", () => {
    const dates = expandWorkshopDeliveryDates({
      id: "w1",
      deliveryDate: "2026-03-10",
      deliveryEndDate: "2026-03-12",
    });
    expect(dates).toHaveLength(3);
    expect(highlightedDatesForWorkshops([{ id: "w1", deliveryDate: "2026-03-10", deliveryEndDate: null }])).toHaveLength(
      1,
    );
  });

  it("workshop detail includes open-report label for the report month", () => {
    const detail = mapWorkshopDetail({
      id: "w1",
      reportMonth: "2026-12-01",
      facilityName: "A",
      deliveryDate: "2026-12-08",
      deliveryEndDate: null,
      organizer: "foundation",
      ownPricing: null,
      children: 12,
      reportStatus: "open",
      hasConfirmationFile: false,
    });
    expect(detail.openReportLabel).toBe(openReportForMonthButtonLabel("2026-12-01"));
    expect(detail.confirmationLabel).toContain("Nie dotyczy");
  });

  it("hub vs editor routing keeps reminder month links on SCR-07 (E08-07-REQ-01)", () => {
    expect(isMonthEditorRoute({ month: "2026-04" })).toBe(true);
    expect(isMonthEditorRoute({ month: "2026-04", year: "2026" })).toBe(false);
    expect(buildRaportyHubHref({ year: 2026, monthTile: "2026-04-01" })).toBe(
      "/reports?year=2026&tile=2026-04",
    );
    expect(buildMojeWarsztatyHubHref({ year: 2026 })).toBe("/months?year=2026");
    expect(buildMonthEditorHref("2026-04", { newWorkshop: true })).toBe(
      "/reports?month=2026-04&newWorkshop=1",
    );
    expect(
      buildMonthEditorHref("2026-04", { newWorkshop: true, returnTo: "months" }),
    ).toBe("/reports?month=2026-04&newWorkshop=1&returnTo=months");
    expect(
      buildMonthEditorHref("2026-05", { editWorkshop: "workshop-1", returnTo: "months" }),
    ).toBe("/reports?month=2026-05&editWorkshop=workshop-1&returnTo=months");
  });

  it("open month picker lists only missing and open non-future months (E08-07-REQ-06/07)", () => {
    const open = listOpenMonthsForPicker([...obligation], reports, now);
    expect(open).toEqual(["2026-05-01", "2026-04-01"]);
    expect(
      isMonthOpenForWorkshopAdd("2026-03-01", obligation, reports, now),
    ).toBe(false);
    expect(
      isMonthOpenForWorkshopAdd("2026-06-01", obligation, reports, now),
    ).toBe(false);
  });

  it("month tile labels map stage and zero kind (SCR-17)", () => {
    expect(monthTileChipLabel("missing", null)).toBe("Do zaraportowania");
    expect(monthTileChipLabel("open", null)).toBe("Szkic");
    expect(monthTileChipLabel("submitted", "zero")).toBe("Bez warsztatów");
    expect(monthTileChipLabel("submitted", "workshops")).toBe("Złożony");
  });

  it("workshop list filters year and facility (E08-07-REQ-02/03/04)", () => {
    const rows = [
      {
        id: "a",
        reportMonth: "2026-01-01",
        facilityId: "f1",
        facilityName: "A",
        deliveryDate: null,
        deliveryEndDate: null,
        organizer: "own",
        ownPricing: "unpaid",
        reportStatus: "open",
      },
      {
        id: "b",
        reportMonth: "2025-12-01",
        facilityId: "f2",
        facilityName: "B",
        deliveryDate: "2025-12-03",
        deliveryEndDate: null,
        organizer: "foundation",
        ownPricing: null,
        reportStatus: "submitted",
      },
    ];
    const filtered = filterWorkshopListRows(rows, 2026, "f1");
    expect(filtered).toHaveLength(1);
    const view = mapWorkshopListRow(filtered[0]!);
    expect(view.statusLabel).toBe("Szkic");
    expect(view.terminLabel).toBe("— – —");
    expect(view.modelLabel).toBe("Realizacja własna nieodpłatna");
  });

  it("year options omit calendar years without obligations (E04 obligation window)", () => {
    expect(
      yearOptionsFromObligationAndWorkshops(["2027-03-01"], []),
    ).toEqual([2027]);
    expect(yearOptionsFromObligationAndWorkshops([], [])).toEqual([]);
  });

  it("trainer shell exposes Raporty and Moje warsztaty separately (E08-07-REQ-10)", () => {
    expect(TRAINER_PANEL_NAV_ITEMS.map((item) => item.label)).toEqual([
      "Pulpit",
      "Raporty",
      "Moje warsztaty",
      "Placówki",
      "Rozliczenia",
    ]);
  });
});