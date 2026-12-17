/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FacilityForm } from "@/features/facilities/components/facility-form";
import { FACILITY_VOIVODESHIP_PLACEHOLDER } from "@/features/facilities/domain/facility-messages";
import { chooseHubDropdown } from "../support/choose-hub-dropdown";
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

    const countyButton = screen.getByRole("button", { name: /Powiat/i }) as HTMLButtonElement;
    expect(countyButton.disabled).toBe(false);

    await chooseHubDropdown(user, /Województwo/i, /małopolskie/i);
    expect((screen.getByRole("button", { name: /Powiat/i }) as HTMLButtonElement).disabled).toBe(
      false,
    );

    await chooseHubDropdown(user, /Województwo/i, FACILITY_VOIVODESHIP_PLACEHOLDER);
    expect((screen.getByRole("button", { name: /Powiat/i }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});