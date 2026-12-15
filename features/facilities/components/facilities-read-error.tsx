"use client";

import { useRouter } from "next/navigation";

import { FACILITY_READ_FAILED } from "@/features/facilities/domain/facility-messages";
import { Button } from "@/components/base/buttons/button";

export function FacilitiesReadError() {
  const router = useRouter();
  return (
    <div role="alert" className="flex flex-col gap-3">
      <p className="text-sm text-error-primary">{FACILITY_READ_FAILED}</p>
      <Button type="button" onClick={() => router.refresh()}>
        Spróbuj ponownie
      </Button>
    </div>
  );
}