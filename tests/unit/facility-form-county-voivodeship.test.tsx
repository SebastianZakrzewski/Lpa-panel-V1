/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FacilityForm } from "@/features/facilities/components/facility-form";
import {
  completeFacilityFormState,
  mockFacilityKindOptions,
  mockVoivodeshipOptions,
} from "../support/facility-v2-fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("@/features/account/components/company-leave-context", () => ({
  useCompanyLeave: () => ({
    setLeaveDirty: vi.fn(),
    clearPendingLeave: vi.fn(),
    beginConfirmedNavigation: vi.fn(),
    resetLeaveSuppress: vi.fn(),
    releaseBackGuard: vi.fn(),
  }),
}));

vi.mock("@/features/facilities/actions/save-facility-action", () => ({
  saveFacilityAction: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

describe("unit / facility form county dependency (E08-05-REQ-02)", () => {
  it("disables county until voivodeship is chosen and clears stale county on change", async () => {
    const user = userEvent.setup();
    render(
      <FacilityForm
        initial={completeFacilityFormState({
          voivodeshipCode: "mazowieckie",
          countyCode: "stale-county",
        })}
        kinds={mockFacilityKindOptions}
        voivodeships={mockVoivodeshipOptions}
        counties={[
          {
            voivodeshipCode: "malopolskie",
            code: "krakowski",
            label: "powiat krakowski",
          },
        ]}
      />,
    );

    const countySelect = screen.getByLabelText(/Powiat/i) as HTMLSelectElement;
    expect(countySelect.disabled).toBe(false);
    expect(countySelect.value).toBe("");

    await user.selectOptions(screen.getByLabelText(/Województwo/i), "malopolskie");
    expect((screen.getByLabelText(/Powiat/i) as HTMLSelectElement).value).toBe("");
    expect((screen.getByLabelText(/Powiat/i) as HTMLSelectElement).disabled).toBe(false);

    await user.selectOptions(screen.getByLabelText(/Województwo/i), "");
    expect((screen.getByLabelText(/Powiat/i) as HTMLSelectElement).disabled).toBe(true);
  });
});