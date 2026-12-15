export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F2FAFC]">
      <header className="border-b border-secondary bg-primary px-4 py-4 text-sm font-bold text-primary">
        Kamiński Foundation
      </header>
      <main className="mx-auto max-w-md px-4 py-8 pb-12">{children}</main>
    </div>
  );
}