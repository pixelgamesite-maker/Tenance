import Link from "next/link";

export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-navy-700 bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-xl font-bold">
            Tenance
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/rent" className="text-white/80 hover:text-white">
              Rent
            </Link>
            <Link href="/login" className="text-white/80 hover:text-white">
              List your property
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-orange px-3 py-1.5 font-semibold text-orange-ink"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      {children}

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
          <p className="font-semibold text-head">Tenance</p>
          <p className="mt-1">
            Find a place. Manage a property. Rent smarter. Nigeria.
          </p>
          <p className="mt-4 text-xs">
            Demo build — listings shown are fictional sample data.
          </p>
        </div>
      </footer>
    </div>
  );
}
