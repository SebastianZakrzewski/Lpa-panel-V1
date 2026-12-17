"use client";

import { Button } from "@/components/base/buttons/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ reset }: ErrorProps) {
  return (
    <section className="flex min-h-screen items-start bg-primary py-16 md:items-center md:py-24">
      <div className="mx-auto max-w-container grow px-4 md:px-8">
        <div className="flex w-full max-w-3xl flex-col gap-8 md:gap-12">
          <div className="flex flex-col gap-4 md:gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-md font-semibold text-brand-secondary">Błąd</span>
              <h1 className="text-display-md font-semibold text-primary md:text-display-lg lg:text-display-xl">
                Nie udało się wczytać strony
              </h1>
            </div>
            <p className="text-lg text-tertiary md:text-xl">
              Wystąpił nieoczekiwany błąd. Spróbuj ponownie.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button size="xl" onClick={() => reset()}>
              Spróbuj ponownie
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}