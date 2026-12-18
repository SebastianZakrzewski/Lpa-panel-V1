/**
 * Maps `/login?reason=` query values to Polish alert copy (E05 / OAuth callback).
 */
export function resolveLoginReasonAlertMessage(reason: string | null): string | null {
  switch (reason) {
    case "oauth_cancelled":
      return "Logowanie przez Google zostało przerwane.";
    case "oauth_failed":
      return "Nie udało się zalogować przez Google. Spróbuj ponownie.";
    case "no_access":
      return "To konto nie ma dostępu do panelu. Skontaktuj się z administratorem.";
    default:
      return null;
  }
}