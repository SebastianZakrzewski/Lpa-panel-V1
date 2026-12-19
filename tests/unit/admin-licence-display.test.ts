import { describe, expect, it } from "vitest";

import { formatAdminLicenceCellLabel } from "@/features/admin/domain/admin-licence-display";

describe("unit / formatAdminLicenceCellLabel", () => {
  it("shows dash for missing or draft reports", () => {
    expect(formatAdminLicenceCellLabel(undefined, [])).toBe("—");
    expect(
      formatAdminLicenceCellLabel({ kind: "workshops", status: "open" }, []),
    ).toBe("—");
  });

  it("shows zero PLN for submitted workshops with no paid licence", () => {
    expect(
      formatAdminLicenceCellLabel({ kind: "workshops", status: "submitted" }, []),
    ).toBe("0,00 zł");
  });

  it("sums own_paid frozen grosz like summary export", () => {
    expect(
      formatAdminLicenceCellLabel(
        { kind: "workshops", status: "submitted" },
        [
          {
            model: "own_paid",
            children: 10,
            teachingPeriods: null,
            frozenGrosz: 12_345,
          },
        ],
      ),
    ).toBe("123,45 zł");
  });
});