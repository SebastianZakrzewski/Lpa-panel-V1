"use client";

import { useRouter } from "next/navigation";

import { ADMIN_READ_FAILED, ADMIN_RETRY_LABEL } from "@/features/admin/domain/admin-messages";
import { Button } from "@/components/base/buttons/button";

export function AdminReadError() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-3 px-4 py-8" role="alert">
      <p>{ADMIN_READ_FAILED}</p>
      <Button type="button" onClick={() => router.refresh()}>
        {ADMIN_RETRY_LABEL}
      </Button>
    </div>
  );
}