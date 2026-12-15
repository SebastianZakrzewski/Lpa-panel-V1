import { redirect } from "next/navigation";

import { CompanyLeaveProvider } from "@/features/account/components/company-leave-context";
import { TrainerShellNav } from "@/features/account/components/trainer-shell-nav";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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
    <CompanyLeaveProvider>
      <div className="min-h-screen bg-secondary">
        <header className="border-b border-secondary bg-primary px-4 py-3">
          <TrainerShellNav />
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
      </div>
    </CompanyLeaveProvider>
  );
}