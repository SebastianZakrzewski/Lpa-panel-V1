import { redirect } from "next/navigation";

import { requireSessionUser } from "@/features/account/server/load-session-roles";
import { TRAINER_HUB_MAIN_CLASS, TRAINER_HUB_PAGE_TITLE_CLASS } from "@/features/report/components/trainer-hub-page-layout";

/** Route stub — story 17 owns settlement data and server rules. */
export default async function SettlementsPage() {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    redirect("/login");
  }

  return (
    <section className={TRAINER_HUB_MAIN_CLASS}>
      <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Rozliczenia</h1>
      <p className="mt-2 text-sm text-secondary">Ta sekcja jest w przygotowaniu.</p>
    </section>
  );
}