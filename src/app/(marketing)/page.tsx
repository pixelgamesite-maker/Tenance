import Link from "next/link";
import { listings, TYPE_LABEL, type PropertyType } from "@/lib/listings";
import { ListingCard } from "@/components/marketplace";

// Our own navy→orange textured hero (Kyoto-dusk direction). The grain is a
// tiny inline SVG turbulence, kept subtle so it reads as "designed", not noisy.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

const featuredTypes: PropertyType[] = [
  "self_contained",
  "studio",
  "1_bed",
  "2_bed",
  "3_bed",
  "duplex",
];

export default function LandingPage() {
  const featured = listings.filter((l) => l.available).slice(0, 4);

  return (
    <main>
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(155deg, #0d2238 0%, #10273f 40%, #1b3a5b 70%, #d98534 125%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay"
          style={{ backgroundImage: GRAIN, backgroundSize: "120px 120px" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 text-white md:py-24">
          <h1 className="max-w-2xl text-3xl font-bold leading-tight md:text-5xl">
            Know what you&apos;ll pay. Know who you&apos;re renting from.
          </h1>
          <p className="mt-4 max-w-xl text-white/80 md:text-lg">
            Verified homes across Nigeria with every charge shown upfront — no
            surprise agent fees, no guesswork.
          </p>

          {/* Search */}
          <form
            action="/rent"
            className="mt-8 flex max-w-2xl flex-col gap-2 rounded-xl bg-white p-2 shadow-sm sm:flex-row"
          >
            <select
              name="city"
              aria-label="City"
              className="rounded-lg border border-border bg-surface px-3 py-2 text-text sm:w-40"
            >
              <option value="">All Nigeria</option>
              <option>Port Harcourt</option>
              <option>Lagos</option>
            </select>
            <input
              name="q"
              placeholder="Area, e.g. Rumuola or Yaba"
              aria-label="Search area"
              className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-text"
            />
            <button
              type="submit"
              className="rounded-lg bg-orange px-5 py-2 font-semibold text-orange-ink"
            >
              Search
            </button>
          </form>

          <p className="mt-4 text-sm text-white/70">
            Every mandatory fee disclosed before you inspect.
          </p>
        </div>
      </section>

      {/* Category tiles */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-sm font-semibold text-muted">Browse by type</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {featuredTypes.map((t) => (
            <Link
              key={t}
              href={`/rent?type=${t}`}
              className="rounded-xl border border-border bg-surface px-3 py-4 text-center text-sm font-medium text-head transition-colors hover:border-navy-700"
            >
              {TYPE_LABEL[t]}
            </Link>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
          {[
            [
              "No surprise charges",
              "Rent, agreement, and legal fees are shown and totalled before you commit.",
            ],
            [
              "Verified listings",
              "Identity, authorization, and inspection checks shown per listing — not one vague badge.",
            ],
            [
              "Accountable management",
              "Behind every home, a landlord with a documented record of the property.",
            ],
          ].map(([title, body]) => (
            <div key={title}>
              <h3 className="font-semibold text-head">{title}</h3>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-head">Available now</h2>
          <Link href="/rent" className="text-sm font-medium text-navy-700 underline">
            See all
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* Landlord CTA */}
      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Own property? Manage it from anywhere.</h2>
            <p className="mt-1 text-white/80">
              Track rent, repairs, and caretakers remotely — see exactly what&apos;s
              happening with your property.
            </p>
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-orange px-5 py-2.5 font-semibold text-orange-ink"
          >
            List your property
          </Link>
        </div>
      </section>
    </main>
  );
}
