import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getListing,
  similarListings,
  listings,
  TYPE_LABEL,
  VERIFICATION_LABEL,
} from "@/lib/listings";
import {
  PhotoPlaceholder,
  ListingCard,
  FeeBreakdown,
  VerificationPills,
} from "@/components/marketplace";

export function generateStaticParams() {
  return listings.map((l) => ({ id: l.id }));
}

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListing(id);
  if (!listing) notFound();
  const similar = similarListings(listing);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Link href="/rent" className="text-sm text-navy-700 underline">
        ← Back to rentals
      </Link>

      {/* Gallery */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <PhotoPlaceholder
          seed={listing.id}
          label={TYPE_LABEL[listing.type]}
          className="h-56 w-full rounded-xl sm:col-span-2"
        />
        <div className="hidden grid-rows-2 gap-2 sm:grid">
          <PhotoPlaceholder seed={listing.id + "a"} label="Living" className="rounded-xl" />
          <PhotoPlaceholder seed={listing.id + "b"} label="Kitchen" className="rounded-xl" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-head">{listing.title}</h1>
            <p className="mt-1 text-muted">
              {listing.area}, {listing.city}, {listing.state} ·{" "}
              {listing.bedrooms} bed · {listing.bathrooms} bath
            </p>
            {!listing.available && (
              <p className="mt-1 text-sm font-semibold text-soon">
                Currently taken
              </p>
            )}
          </div>

          <p className="text-text">{listing.description}</p>

          <section>
            <h2 className="text-sm font-semibold text-head">Amenities</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {listing.amenities.map((a) => (
                <li
                  key={a}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-text"
                >
                  {a}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-head">Verification</h2>
            <div className="mt-2">
              <VerificationPills levels={listing.verification} />
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted">
              {listing.verification.map((v) => (
                <li key={v}>· {VERIFICATION_LABEL[v]}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">
              Verification records what Tenance checked. It is not a guarantee of
              legal title.
            </p>
          </section>
        </div>

        {/* Sidebar: cost + contact */}
        <aside className="space-y-4">
          <FeeBreakdown listing={listing} />
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm text-muted">Managed by</p>
            <p className="font-medium text-head">{listing.managedBy}</p>
            <button
              type="button"
              className="mt-3 w-full rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-orange-ink"
            >
              Request inspection
            </button>
            <p className="mt-2 text-xs text-muted">
              Demo — inspection booking is not wired up yet.
            </p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-head">
            Similar in {listing.city}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {similar.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
