"use client";

import { useState } from "react";
import { Trash01 } from "@untitledui/icons";

import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  label: string;
  onDelete: () => Promise<void> | void;
};

export function ListRowDeleteButton({ label, onDelete }: Props) {
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      className={cx(
        focusRingClassName,
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-tertiary hover:bg-black/5 hover:text-primary disabled:opacity-40",
      )}
      aria-label={label}
      disabled={pending}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setPending(true);
        void Promise.resolve(onDelete()).finally(() => setPending(false));
      }}
    >
      <Trash01 className="size-4" aria-hidden />
    </button>
  );
}