import Link from "next/link";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-secondary">
      <header className="border-b border-secondary bg-primary px-4 py-3">
        <nav className="mx-auto flex max-w-4xl gap-4 text-sm">
          <Link href="/months">Miesiące</Link>
          <Link href="/company">Profil firmy</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}