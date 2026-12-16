import { describe, expect, it } from "vitest";

import {
  isMonthEditorRoute,
  buildMonthEditorHref,
  buildMojeWarsztatyHubHref,
} from "@/features/report/domain/moje-warsztaty-routing";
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

  it("hub vs editor routing keeps reminder month links on SCR-07 (E08-07-REQ-01)", () => {
    expect(isMonthEditorRoute({ month: "2026-04" })).toBe(true);
    expect(isMonthEditorRoute({ month: "2026-04", tab: "month" })).toBe(false);
    expect(buildMojeWarsztatyHubHref({ year: 2026, monthTile: "2026-04-01" })).toBe(
      "/months?tab=month&year=2026&month=2026-04",
    );
    expect(buildMonthEditorHref("2026-04", { newWorkshop: true })).toBe(
      "/months?month=2026-04&newWorkshop=1",
    );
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
        reportStatus: "open",
      },
      {
        id: "b",
        reportMonth: "2025-12-01",
        facilityId: "f2",
        facilityName: "B",
        deliveryDate: "2025-12-03",
        deliveryEndDate: null,
        reportStatus: "submitted",
      },
    ];
    const filtered = filterWorkshopListRows(rows, 2026, "f1");
    expect(filtered).toHaveLength(1);
    const view = mapWorkshopListRow(filtered[0]!);
    expect(view.statusLabel).toBe("Szkic");
    expect(view.dateFromLabel).toBe("—");
    expect(view.dateToLabel).toBe("—");
  });

  it("year options omit calendar years without obligations (E04 obligation window)", () => {
    expect(
      yearOptionsFromObligationAndWorkshops(["2027-03-01"], []),
    ).toEqual([2027]);
    expect(yearOptionsFromObligationAndWorkshops([], [])).toEqual([]);
  });

  it("trainer shell exposes exactly four destinations (E08-07-REQ-10)", () => {
    expect(TRAINER_PANEL_NAV_ITEMS.map((item) => item.label)).toEqual([
      "Pulpit",
      "Moje warsztaty",
      "Placówki",
      "Profil",
    ]);
  });
});