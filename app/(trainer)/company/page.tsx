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

  const profile = await readOwnTrainerCompany(supabase, user.id);
  if (!profile) {
    notFound();
  }

  return <CompanyProfileForm initial={profile} />;
}