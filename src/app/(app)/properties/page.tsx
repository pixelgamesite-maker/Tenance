import Link from "next/link";
import { getProperties, getUnits, rentStatus } from "@/lib/data";
import { DemoBanner } from "@/components/ui";

export default function PropertiesPage() {
  const properties = getProperties();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-head">Properties</h1>
        <DemoBanner />
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {properties.map((property) => {
          const units = getUnits(property.id);
          const occupied = units.filter((u) => u.status === "occupied").length;
          const attention = units.filter(
            (u) => rentStatus(u) === "overdue",
          ).length;

          return (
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
                  {units.length} units · {occupied} occupied
                </p>
                {attention > 0 && (
                  <p className="mt-1 text-xs font-semibold text-late">
                    {attention} overdue
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
