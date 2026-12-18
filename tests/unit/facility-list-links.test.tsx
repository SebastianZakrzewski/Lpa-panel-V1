/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FacilityList } from "@/features/facilities/components/facility-list";
import type { FacilityRow } from "@/features/facilities/repositories/facilities-repository";
import { mockVoivodeshipOptions } from "../support/facility-v2-fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/image")>();
  return {
    ...actual,
    default: ({ alt, src }: { alt: string; src: string }) => <img alt={alt} src={src} />,
  };
});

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
  it("links each row to /facilities/[id] (E02-REQ-04)", async () => {
    const user = userEvent.setup();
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

    await user.click(screen.getByRole("button", { name: /^Placówka przykładowa/ }));
    const link = screen.getByRole("link", { name: "Edytuj" });
    expect(link.getAttribute("href")).toBe(
      "/facilities/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
  });
});