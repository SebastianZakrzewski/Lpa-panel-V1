import { CompanyProfileForm } from "@/features/account/components/company-profile-form";
import { readOwnTrainerCompany } from "@/features/account/repositories/trainer-profile-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export default async function CompanyPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    notFound();
  }

  let profile;
  try {
    profile = await readOwnTrainerCompany(supabase, user.id);
  } catch {
    return (
      <p role="alert" className="text-sm text-error-primary">
        Nie udało się zapisać.
      </p>
    );
  }
  if (!profile) {
    notFound();
  }

  return <CompanyProfileForm initial={profile} />;
}