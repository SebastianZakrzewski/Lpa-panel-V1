import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

/** Visually hidden until keyboard focus — points at `#main-content`. */
export function SkipToMainLink() {
  return (
    <a
      href="#main-content"
      className={cx(
        focusRingClassName,
        "sr-only fixed left-4 top-4 z-[100] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary shadow-lg",
        "focus:not-sr-only",
      )}
    >
      Przejdź do treści głównej
    </a>
  );
}