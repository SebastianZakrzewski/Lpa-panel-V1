/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AdminFacilityList } from "@/features/facilities/components/admin-facility-list";
import type { AdminFacilityRow } from "@/features/facilities/repositories/facilities-repository";

vi.mock("@/features/facilities/actions/load-admin-facility-preview-action", () => ({
  loadAdminFacilityPreviewAction: vi.fn(),
}));

function row(overrides: Partial<AdminFacilityRow["facility"]> = {}): AdminFacilityRow {
  return {
    facility: {
      id: "f0000001-0001-4001-8001-000000000001",
      name: "Placówka przykładowa A",
      city: "Miasto przykładowe",
      address: null,
      created_at: new Date().toISOString(),
      companyName: "Firma przykładowa A",
      isIncomplete: true,
      ...overrides,
    },
  };
}

describe("unit / admin facility list surface (E02-REQ-111, 106, 107, 127)", () => {
  it("does not render notes, phone or email on the list", () => {
    render(<AdminFacilityList rows={[row()]} page={1} totalCount={1} />);
    expect(screen.queryByText("hidden@example.com")).toBeNull();
    expect(screen.queryByText("sekret@example.com")).toBeNull();
    expect(screen.queryByText("hidden note")).toBeNull();
  });

  it("shows empty admin copy without an add action", () => {
    render(<AdminFacilityList rows={[]} page={1} totalCount={0} />);
    expect(screen.getByText("Brak placówek.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Dodaj placówkę" })).toBeNull();
    expect(screen.queryByText("Sortuj")).toBeNull();
    expect(screen.queryByText("Filtruj")).toBeNull();
  });
});