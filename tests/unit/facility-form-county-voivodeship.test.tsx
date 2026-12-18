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

    const countyValue = () =>
      (document.querySelector('input[name="countyCode"]') as HTMLInputElement).value;
    const countyButton = () => screen.getByRole("button", { name: /Powiat/i });

    expect(countyButton().getAttribute("aria-disabled")).not.toBe("true");
    expect(countyButton().textContent).toContain("Wybierz");

    await user.click(screen.getByRole("button", { name: /^Województwo/ }));
    await user.click(screen.getByRole("option", { name: "małopolskie" }));
    expect(countyButton().getAttribute("aria-disabled")).not.toBe("true");
    expect(countyValue()).toBe("");

    await user.click(screen.getByRole("button", { name: /^Województwo/ }));
    await user.click(screen.getByRole("option", { name: "Wybierz województwo" }));
    expect((countyButton() as HTMLButtonElement).disabled).toBe(true);
  });
});