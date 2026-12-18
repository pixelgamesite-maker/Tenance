import Link from "next/link";
import { landlordLabel } from "@/lib/data";
import { hasSupabase } from "@/lib/supabase/config";

const nav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/properties", label: "Properties" },
];

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const name = await landlordLabel();
  const live = hasSupabase();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="flex flex-col gap-1 border-b border-navy-700 bg-navy px-4 py-4 text-white md:border-b-0 md:border-r">
        <div className="flex items-center justify-between md:block">
          <Link href="/dashboard" className="text-xl font-bold">
            Tenance
          </Link>
          <p className="text-xs text-white/60 md:mt-1">Landlord workspace</p>
        </div>
        <nav className="mt-2 flex gap-1 md:mt-6 md:flex-col">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-white/10 pt-3 text-xs text-white/60 md:block">
          Signed in as
          <br />
          <span className="text-white/90">{name || "Demo landlord"}</span>
          {live && (
            <form action="/auth/signout" method="post" className="mt-2">
              <button
                type="submit"
                className="text-white/70 underline hover:text-white"
              >
                Sign out
              </button>
            </form>
          )}
        </div>
      </aside>

      <main className="px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
