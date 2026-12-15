import { ResetPasswordForm } from "@/features/account/components/reset-password-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type SearchParams = Promise<{ reason?: string }>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  let deadLink = params.reason === "otp_expired";

  if (!deadLink) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      deadLink = true;
    }
  }

  return <ResetPasswordForm deadLink={deadLink} />;
}