import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AdminShell } from "@/features/account/components/admin-shell";
import { adminShellAllowed, requireSessionUser } from "@/features/account/server/load-session-roles";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    redirect("/login");
  }

  const pathname = (await headers()).get("x-pathname") ?? "";
  const isAdminFacilitiesRoute = pathname.startsWith("/admin/facilities");

  if (!adminShellAllowed(auth.session.roles)) {
    if (isAdminFacilitiesRoute) {
      return <>{children}</>;
    }
    redirect("/months");
  }

  return <AdminShell roles={auth.session.roles}>{children}</AdminShell>;
}