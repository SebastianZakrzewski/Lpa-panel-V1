import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <h1 className="text-display-xs font-semibold text-primary">Nie pamiętam hasła</h1>
      <p className="text-secondary">Pełny ekran odzyskiwania hasła dostarcza kolejna historia w epiku E01.</p>
      <Link href="/login" className="text-sm underline">
        Wróć do logowania
      </Link>
    </div>
  );
}