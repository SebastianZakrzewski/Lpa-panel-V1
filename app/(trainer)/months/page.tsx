import Link from "next/link";

export default function MonthsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-display-xs font-semibold text-primary">Miesiące</h1>
      <p className="text-secondary">Lista miesięcy raportowych pojawi się w historii E03.</p>
      <Link href="/company" className="text-sm underline">
        Profil firmy
      </Link>
    </div>
  );
}