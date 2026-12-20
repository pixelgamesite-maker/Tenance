import Link from "next/link";
import { TYPE_LABEL, type PropertyType } from "@/lib/listings";
import { loadListings } from "@/lib/listings-data";
import { ListingCard } from "@/components/marketplace";

const TYPES: PropertyType[] = [
  "self_contained",
  "studio",
  "1_bed",
  "2_bed",
  "3_bed",
  "duplex",
];

function num(v: string | undefined): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function RentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams; // Next 16: searchParams is async
  const get = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };

  const city = get("city") ?? "";
  const type = get("type") ?? "";
  const q = get("q") ?? "";
  const verifiedOnly = get("verified") === "1";
  const minPrice = num(get("min"));
  const maxPrice = num(get("max"));
  const beds = num(get("beds"));

  const results = await loadListings({
    city: city || undefined,
    type: type || undefined,
    q: q || undefined,
    verifiedOnly,
    minPrice,
    maxPrice,
    beds,
  });

  const field =
    "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-head">Rentals</h1>

      {/* Filters (GET form → URL params, server-rendered results) */}
      <form className="mt-4 flex flex-wrap items-end gap-2">
        <label className="text-xs text-muted">
          City
          <select name="city" defaultValue={city} className={`mt-1 block ${field}`}>
            <option value="">All Nigeria</option>
            <option>Port Harcourt</option>
            <option>Lagos</option>
          </select>
        </label>
        <label className="text-xs text-muted">
          Type
          <select name="type" defaultValue={type} className={`mt-1 block ${field}`}>
            <option value="">Any type</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted">
          Min ₦/yr
          <input
            name="min"
            type="number"
            inputMode="numeric"
            defaultValue={minPrice ?? ""}
            className={`mt-1 block w-28 ${field}`}
          />
        </label>
        <label className="text-xs text-muted">
          Max ₦/yr
          <input
            name="max"
            type="number"
            inputMode="numeric"
            defaultValue={maxPrice ?? ""}
            className={`mt-1 block w-28 ${field}`}
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          <input
            name="verified"
            type="checkbox"
            value="1"
            defaultChecked={verifiedOnly}
          />
          Inspected only
        </label>
        <button
          type="submit"
          className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-orange-ink"
        >
          Apply
        </button>
        <Link href="/rent" className="px-2 py-2 text-sm text-navy-700 underline">
          Reset
        </Link>
      </form>

      <p className="mt-4 text-sm text-muted">
        {results.length} {results.length === 1 ? "home" : "homes"}
        {city ? ` in ${city}` : ""}
      </p>

      {results.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No homes match these filters. Try widening your search.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </main>
  );
}
