import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function AdminLayout({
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

  const { data: roles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (rolesError) {
    redirect("/login");
  }

  const isAdmin = roles?.some((row) => row.role === "admin") ?? false;
  if (!isAdmin) {
    redirect("/months");
  }

  return <div className="min-h-screen bg-secondary">{children}</div>;
}