import { SkipToMainLink } from "@/components/ui/skip-to-main-link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F2FAFC]">
      <SkipToMainLink />
      <header className="border-b border-secondary bg-primary px-4 py-4 text-sm font-bold text-primary">
        Kamiński Foundation
      </header>
      <main id="main-content" className="mx-auto max-w-md px-4 py-8 pb-12">
        {children}
      </main>
    </div>
  );
}