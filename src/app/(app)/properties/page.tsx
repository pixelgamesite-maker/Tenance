import Link from "next/link";
import { loadProperties } from "@/lib/data";
import { DemoBanner } from "@/components/ui";
import { hasSupabase } from "@/lib/supabase/config";

export default async function PropertiesPage() {
  const cards = await loadProperties();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-head">Properties</h1>
        {!hasSupabase() && <DemoBanner />}
      </div>

      {cards.length === 0 ? (
        <p className="text-sm text-muted">
          No properties yet. Add your first property to get started.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {cards.map(({ property, units, occupied, overdue }) => (
            <li key={property.id}>
              <Link
                href={`/properties/${property.id}`}
                className="block rounded-xl border border-border bg-surface p-4 transition-colors hover:border-navy-700"
              >
                <p className="font-semibold text-head">{property.name}</p>
                <p className="text-sm text-muted">
                  {property.area}, {property.city}
                </p>
                <p className="mt-3 text-sm text-text">
                  {units} units · {occupied} occupied
                </p>
                {overdue > 0 && (
                  <p className="mt-1 text-xs font-semibold text-late">
                    {overdue} overdue
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
