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
import { NAME_REQUIRED_MESSAGE } from "@/features/facilities/domain/facility-messages";
import {
  completeFacilityFormState,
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

const formProps = {
  kinds: mockFacilityKindOptions,
  voivodeships: mockVoivodeshipOptions,
  counties: [] as import("@/features/facilities/repositories/facility-dictionaries-repository").CountyOption[],
};

function renderForm(initial = completeFacilityFormState({ id: undefined })) {
  return render(<FacilityForm initial={initial} {...formProps} />);
}

function peselLike(): string {
  const body = "4405140135";
  return body + String(peselCheckDigit(body));
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("unit / FacilityForm rendered validation (E02-REQ-33/34)", () => {
  it("rejects contact person before phone in the banner when both fail digit check", async () => {
    const user = userEvent.setup();
    const digit = peselLike();

    renderForm();

    await user.type(screen.getByLabelText(/Osoba kontaktowa/i), digit);
    await user.type(screen.getByLabelText(/Telefon/i), digit);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe(DIGIT_SEQUENCE_FIELD_MESSAGE);
      expect(document.activeElement).toBe(screen.getByLabelText(/Osoba kontaktowa/i));
    });
    expect(screen.getByLabelText(/Osoba kontaktowa/i).getAttribute("aria-invalid")).not.toBe(
      "true",
    );
    expect(screen.getByLabelText(/Telefon/i).getAttribute("aria-invalid")).not.toBe("true");
    expect(saveFacilityAction).not.toHaveBeenCalled();
  });

  it("focuses contact person, phone, and note when each is the first rejected field", async () => {
    const user = userEvent.setup();
    const digit = peselLike();

    const { unmount } = renderForm();
    await user.type(screen.getByLabelText(/Osoba kontaktowa/i), digit);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText(/Osoba kontaktowa/i));
    });
    unmount();

    renderForm();
    await user.type(screen.getByLabelText(/Telefon/i), digit);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText(/Telefon/i));
    });
    cleanup();

    renderForm();
    await user.type(screen.getByLabelText(/Notatka/i), digit);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText(/Notatka/i));
    });
  });

  it("sets aria-invalid only on postal code, email, and empty name", async () => {
    const user = userEvent.setup();
    const digit = peselLike();

    renderForm();
    await user.clear(screen.getByLabelText(/Kod pocztowy/i));
    await user.type(screen.getByLabelText(/Kod pocztowy/i), "00 000");
    await user.type(screen.getByLabelText(/E-mail/i), "a @b");
    await user.type(screen.getByLabelText(/Telefon/i), digit);
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Kod pocztowy/i).getAttribute("aria-invalid")).toBe(
        "true",
      );
      expect(screen.getByLabelText(/E-mail/i).getAttribute("aria-invalid")).toBe("true");
    });
    expect(screen.getByLabelText(/Telefon/i).getAttribute("aria-invalid")).not.toBe("true");

    cleanup();

    renderForm(completeFacilityFormState({ id: undefined, name: "" }));
    await user.click(screen.getByRole("button", { name: "Zapisz placówkę" }));
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe(NAME_REQUIRED_MESSAGE);
      expect(screen.getByLabelText(/^Nazwa/i).getAttribute("aria-invalid")).toBe("true");
      expect(document.activeElement).toBe(screen.getByLabelText(/^Nazwa/i));
    });
    expect(saveFacilityAction).not.toHaveBeenCalled();
  });
});