/**
 * @vitest-environment jsdom
 */
import { forwardRef, useEffect, useImperativeHandle } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const signupAction = vi.fn();
const replace = vi.fn();

let issueTurnstileTokenOnMount = true;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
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

vi.mock("@/features/account/actions/signup-action", () => ({
  signupAction: (...args: unknown[]) => signupAction(...args),
}));

const TurnstileFieldMock = forwardRef<
  { resetAfterFailure: () => void },
  { onToken: (token: string | null) => void; invalid?: boolean; tabIndex?: number }
>(function TurnstileFieldMock({ onToken, tabIndex = 0 }, ref) {
  useImperativeHandle(ref, () => ({
    resetAfterFailure: () => onToken(null),
  }));

  useEffect(() => {
    if (issueTurnstileTokenOnMount) {
      onToken("mock-turnstile-token");
    }
  }, [onToken]);

  return (
    <div data-testid="turnstile-field">
      <div data-testid="turnstile-focus-target" tabIndex={tabIndex} />
    </div>
  );
});

vi.mock("@/features/account/components/turnstile-field", () => ({
  TurnstileField: TurnstileFieldMock,
}));

const TURNSTILE_SENTENCE = "Potwierdź, że nie jesteś automatem.";

describe("SignupForm Turnstile UX (DOM)", () => {
  const prevDisabled = process.env.NEXT_PUBLIC_TURNSTILE_DISABLED;
  const prevKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    issueTurnstileTokenOnMount = true;
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "false";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
    signupAction.mockResolvedValue({ ok: true, view: "check-mail", email: "trainer@example.com" });
  });

  afterEach(() => {
    cleanup();
    if (prevDisabled === undefined) {
      delete process.env.NEXT_PUBLIC_TURNSTILE_DISABLED;
    } else {
      process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = prevDisabled;
    }
    if (prevKey === undefined) {
      delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    } else {
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = prevKey;
    }
  });

  async function importSignupForm() {
    const { SignupForm } = await import("@/features/account/components/signup-form");
    return SignupForm;
  }

  it("shows the Turnstile failure sentence when signupAction returns captcha field error (E01-REQ-25)", async () => {
    signupAction.mockResolvedValue({
      ok: false,
      fieldErrors: { captcha: TURNSTILE_SENTENCE },
    });

    const SignupForm = await importSignupForm();
    const user = userEvent.setup();
    const view = render(<SignupForm />);
    const emailInput = view.container.querySelector('input[name="email"]') as HTMLInputElement;
    const passwordInput = view.container.querySelector('input[name="password"]') as HTMLInputElement;

    await user.type(emailInput, "trainer@example.com");
    await user.type(passwordInput, "haslo1234");
    await user.click(screen.getByRole("button", { name: "Załóż konto" }));

    const message = await screen.findByText(TURNSTILE_SENTENCE);
    expect(message).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Sprawdź skrzynkę" })).toBeNull();
  });

  it("shows the Turnstile failure sentence when captcha token is missing on submit", async () => {
    issueTurnstileTokenOnMount = false;

    const SignupForm = await importSignupForm();
    const user = userEvent.setup();
    const view = render(<SignupForm />);
    const emailInput = view.container.querySelector('input[name="email"]') as HTMLInputElement;
    const passwordInput = view.container.querySelector('input[name="password"]') as HTMLInputElement;

    await user.type(emailInput, "trainer@example.com");
    await user.type(passwordInput, "haslo1234");
    await user.click(screen.getByRole("button", { name: "Załóż konto" }));

    expect(await screen.findByText(TURNSTILE_SENTENCE)).toBeTruthy();
    expect(signupAction).not.toHaveBeenCalled();
  });

  it("tabs email → password → Turnstile → submit when the widget is enabled (E01-REQ-58)", async () => {
    const SignupForm = await importSignupForm();
    const user = userEvent.setup();
    const view = render(<SignupForm />);

    const email = view.container.querySelector('input[name="email"]') as HTMLInputElement;
    const password = view.container.querySelector('input[name="password"]') as HTMLInputElement;
    const turnstile = screen.getByTestId("turnstile-focus-target");
    const submit = screen.getByRole("button", { name: "Załóż konto" });

    email.focus();
    expect(document.activeElement).toBe(email);

    await user.tab();
    expect(document.activeElement).toBe(password);

    await user.tab();
    expect(document.activeElement).toBe(turnstile);

    await user.tab();
    expect(document.activeElement).toBe(submit);
  });
});