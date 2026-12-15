/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadAdminFacilityPreviewAction } from "@/features/facilities/actions/load-admin-facility-preview-action";
import { AdminFacilityList } from "@/features/facilities/components/admin-facility-list";
import {
  FACILITY_READ_FAILED,
  INCOMPLETE_CHIP_LABEL,
  NOT_FOUND_MESSAGE,
} from "@/features/facilities/domain/facility-messages";
import type { AdminFacilityRow } from "@/features/facilities/repositories/facilities-repository";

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
  const tables = screen.getAllByRole("table");
  return within(tables[tables.length - 1]!);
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
      />,
    );
    expect(listTable().getByText(INCOMPLETE_CHIP_LABEL)).toBeTruthy();
    expect(listTable().getByText("Profil bez nazwy firmy")).toBeTruthy();
    expect(screen.queryByText("contact_person")).toBeNull();
  });

  it("shows empty admin copy without an add action", () => {
    render(<AdminFacilityList rows={[]} page={1} totalCount={0} />);
    expect(screen.getByText("Brak placówek.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Dodaj placówkę" })).toBeNull();
    expect(screen.queryByText("Sortuj")).toBeNull();
    expect(screen.queryByText("Filtruj")).toBeNull();
  });

  it("shows Nie znaleziono. when preview returns not-found", async () => {
    loadPreview.mockResolvedValue({ ok: false, reason: "not-found" });
    render(<AdminFacilityList rows={[row()]} page={1} totalCount={1} />);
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
        form: {
          id,
          name: "Placówka B",
          kind: "school",
          city: "B",
          postalCode: "",
          street: "",
          contactPerson: "",
          phone: "",
          email: "",
          note: "",
        },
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
      form: {
        id: "f0000001-0001-4001-8001-000000000001",
        name: "Placówka przykładowa A",
        kind: "school",
        city: "A",
        postalCode: "",
        street: "",
        contactPerson: "",
        phone: "",
        email: "",
        note: "",
      },
      companyName: "Firma przykładowa A",
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(previewRoot().queryByRole("heading", { name: "Placówka przykładowa A" })).toBeNull();
    expect(previewRoot().getByRole("heading", { name: "Placówka B" })).toBeTruthy();
  });
});