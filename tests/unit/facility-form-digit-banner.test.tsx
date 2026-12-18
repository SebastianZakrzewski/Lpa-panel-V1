/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DIGIT_SEQUENCE_FIELD_MESSAGE,
  peselCheckDigit,
} from "@/features/account/domain/pesel-digit-sequence";
import { FacilityForm } from "@/features/facilities/components/facility-form";
import { newFacilityFormState } from "@/features/facilities/domain/facility-form-state";
import {
  mockFacilityKindOptions,
  mockVoivodeshipOptions,
} from "../support/facility-v2-fixtures";

const saveFacilityAction = vi.fn();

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
    attemptNavigate: vi.fn(),
  }),
}));

vi.mock("@/features/facilities/actions/save-facility-action", () => ({
  saveFacilityAction: (...args: unknown[]) => saveFacilityAction(...args),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("unit / FacilityForm digit rejects (E02-REQ-33)", () => {
  it("shows digit banner and does not call save for PESEL-shaped phone", async () => {
    const user = userEvent.setup();
    const body = "4405140135";
    const phone = body + String(peselCheckDigit(body));

    render(
      <FacilityForm
        initial={newFacilityFormState()}
        kinds={mockFacilityKindOptions}
        voivodeships={mockVoivodeshipOptions}
        counties={[]}
      />,
    );

    await user.type(screen.getByLabelText(/^Nazwa/i), "Placówka");
    await user.click(screen.getByRole("button", { name: /^Rodzaj/ }));
    await user.click(screen.getByRole("option", { name: "Szkoła podstawowa" }));
    await user.type(screen.getByLabelText(/Miejscowość/i), "Miasto");
    await user.type(screen.getByLabelText(/Kod pocztowy/i), "00-000");
    await user.type(screen.getByLabelText(/Telefon/i), phone);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain(
        DIGIT_SEQUENCE_FIELD_MESSAGE,
      );
    });
    expect(saveFacilityAction).not.toHaveBeenCalled();
  });
});