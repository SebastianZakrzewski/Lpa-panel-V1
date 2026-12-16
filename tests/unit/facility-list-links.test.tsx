/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FacilityList } from "@/features/facilities/components/facility-list";
import type { FacilityRow } from "@/features/facilities/repositories/facilities-repository";
import { mockVoivodeshipOptions } from "../support/facility-v2-fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
});

describe("unit / FacilityList links", () => {
  it("links each row to /facilities/[id] (E02-REQ-04)", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("min-width: 768px"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
    const row: FacilityRow = {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      name: "Placówka przykładowa",
      kind: "school",
      city: "Miasto",
      postal_code: "00-000",
      address: null,
      contact_person: null,
      phone: "123",
      email: null,
      notes: null,
      owner_trainer_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      archived_at: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      contact_position: null,
      county_code: null,
      rspo: null,
      voivodeship_code: null,
      website: null,
    };

    render(<FacilityList rows={[row]} voivodeships={mockVoivodeshipOptions} />);

    const link = screen.getByRole("link", { name: /Placówka przykładowa/i });
    expect(link.getAttribute("href")).toBe(
      "/facilities/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
  });
});