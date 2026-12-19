/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadAdminFacilityPreviewAction } from "@/features/facilities/actions/load-admin-facility-preview-action";
import { AdminFacilityList } from "@/features/facilities/components/admin-facility-list";
import {
  ADMIN_BLANK_CONTRACT_SETTLEMENT,
  ADMIN_BLANK_PROFILE_DATA,
} from "@/features/admin/domain/admin-messages";
import {
  FACILITY_READ_FAILED,
  INCOMPLETE_CHIP_LABEL,
  NOT_FOUND_MESSAGE,
} from "@/features/facilities/domain/facility-messages";
import type { AdminFacilityRow } from "@/features/facilities/repositories/facilities-repository";
import {
  completeFacilityFormState,
  mockVoivodeshipOptions,
} from "../support/facility-v2-fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/features/facilities/actions/load-admin-facility-preview-action", () => ({
  loadAdminFacilityPreviewAction: vi.fn(),
}));

const loadPreview = vi.mocked(loadAdminFacilityPreviewAction);

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  loadPreview.mockReset();
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("min-width: 1024px"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

function listTable() {
  return within(screen.getByRole("grid", { name: "Lista placówek" }));
}

function previewRoot() {
  const el = document.querySelector('aside[aria-label="Podgląd placówki"]');
  if (!el) {
    throw new Error("preview aside missing");
  }
  return within(el as HTMLElement);
}

function row(overrides: Partial<AdminFacilityRow["facility"]> = {}): AdminFacilityRow {
  return {
    facility: {
      id: "f0000001-0001-4001-8001-000000000001",
      name: "Placówka przykładowa A",
      city: "Miasto przykładowe",
      address: null,
      created_at: new Date().toISOString(),
      companyName: "Firma przykładowa A",
      ownerFirstName: null,
      ownerLastName: null,
      ownerSettlementKind: "invoice",
      voivodeshipCode: null,
      isIncomplete: true,
      ...overrides,
    },
  };
}

describe("unit / admin facility list surface (E02-REQ-111, 106, 107, 127)", () => {
  it("shows the incomplete chip from server data without leaking contact fields", () => {
    render(
      <AdminFacilityList
        rows={[
          row({ isIncomplete: true, companyName: null, name: "Placówka seed 3" }),
        ]}
        page={1}
        totalCount={1}
        voivodeships={mockVoivodeshipOptions}
      />,
    );
    expect(listTable().getByText(INCOMPLETE_CHIP_LABEL)).toBeTruthy();
    expect(listTable().getByText(ADMIN_BLANK_PROFILE_DATA)).toBeTruthy();
    expect(screen.queryByText("contact_person")).toBeNull();
  });

  it("shows contract trainer personal names instead of company fallback (AD-108)", () => {
    render(
      <AdminFacilityList
        rows={[
          row({
            companyName: null,
            ownerSettlementKind: "contract",
            ownerFirstName: "Imie",
            ownerLastName: "Nazwisko",
          }),
        ]}
        page={1}
        totalCount={1}
        voivodeships={mockVoivodeshipOptions}
      />,
    );
    expect(listTable().getByText("Imie Nazwisko")).toBeTruthy();
    expect(listTable().queryByText(ADMIN_BLANK_PROFILE_DATA)).toBeNull();
    expect(listTable().queryByText(ADMIN_BLANK_CONTRACT_SETTLEMENT)).toBeNull();
  });

  it("shows empty admin copy without an add action", () => {
    render(
      <AdminFacilityList
        rows={[]}
        page={1}
        totalCount={0}
        voivodeships={mockVoivodeshipOptions}
      />,
    );
    expect(screen.getByText("Brak placówek.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Dodaj placówkę" })).toBeNull();
    expect(screen.queryByText("Sortuj")).toBeNull();
    expect(screen.queryByText("Filtruj")).toBeNull();
  });

  it("shows Nie znaleziono. when preview returns not-found", async () => {
    loadPreview.mockResolvedValue({ ok: false, reason: "not-found" });
    render(
      <AdminFacilityList
        rows={[row()]}
        page={1}
        totalCount={1}
        voivodeships={mockVoivodeshipOptions}
      />,
    );
    fireEvent.click(listTable().getByRole("button", { name: /Placówka przykładowa A/ }));
    await waitFor(() => {
      expect(previewRoot().getByText(NOT_FOUND_MESSAGE)).toBeTruthy();
    });
    expect(screen.queryByText("Ładowanie podglądu…")).toBeNull();
  });

  it("shows read-failed and no spinner when preview action rejects", async () => {
    loadPreview.mockRejectedValue(new Error("network"));
    render(
      <AdminFacilityList
        rows={[
          row(),
          row({
            id: "f0000001-0001-4001-8001-000000000002",
            name: "Placówka B",
          }),
        ]}
        page={1}
        totalCount={2}
        voivodeships={mockVoivodeshipOptions}
      />,
    );
    fireEvent.click(listTable().getByRole("button", { name: /Placówka przykładowa A/ }));
    await waitFor(() => {
      expect(previewRoot().getByText(FACILITY_READ_FAILED)).toBeTruthy();
    });
    expect(screen.queryByText("Ładowanie podglądu…")).toBeNull();
  });

  it("never shows facility A preview data after selecting B when A resolves late", async () => {
    let resolveA: (value: Awaited<ReturnType<typeof loadPreview>>) => void = () => {};
    const slowA = new Promise<Awaited<ReturnType<typeof loadPreview>>>((resolve) => {
      resolveA = resolve;
    });
    loadPreview.mockImplementation(async (id: string) => {
      if (id === "f0000001-0001-4001-8001-000000000001") {
        return slowA;
      }
      return {
        ok: true,
        form: completeFacilityFormState({ id, name: "Placówka B", city: "B" }),
        companyName: "Firma B",
      };
    });

    render(
      <AdminFacilityList
        rows={[
          row(),
          row({
            id: "f0000001-0001-4001-8001-000000000002",
            name: "Placówka B",
          }),
        ]}
        page={1}
        totalCount={2}
        voivodeships={mockVoivodeshipOptions}
      />,
    );

    const table = listTable();
    fireEvent.click(table.getByRole("button", { name: /Placówka przykładowa A/ }));
    fireEvent.click(table.getByRole("button", { name: /Placówka B/ }));
    await waitFor(() => {
      expect(previewRoot().getByRole("heading", { name: "Placówka B" })).toBeTruthy();
    });
    expect(previewRoot().queryByRole("heading", { name: "Placówka przykładowa A" })).toBeNull();

    resolveA({
      ok: true,
      form: completeFacilityFormState({
        id: "f0000001-0001-4001-8001-000000000001",
        name: "Placówka przykładowa A",
        city: "A",
      }),
      companyName: "Firma przykładowa A",
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(previewRoot().queryByRole("heading", { name: "Placówka przykładowa A" })).toBeNull();
    expect(previewRoot().getByRole("heading", { name: "Placówka B" })).toBeTruthy();
  });
});