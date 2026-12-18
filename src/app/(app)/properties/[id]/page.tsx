import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProperty,
  getProperties,
  getUnits,
  getActiveLease,
  rentStatus,
  getRepairsForUnit,
} from "@/lib/data";
import { naira, shortDate } from "@/lib/format";
import {
  RentBadge,
  UnitStatusBadge,
  Card,
  DemoBanner,
} from "@/components/ui";

// Pre-render the known demo properties.
export function generateStaticParams() {
  return getProperties().map((p) => ({ id: p.id }));
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // Next 16: params is async
  const property = getProperty(id);
  if (!property) notFound();

  const units = getUnits(property.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/properties"
          className="text-sm text-navy-700 underline"
        >
          ← Properties
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-head">{property.name}</h1>
            <p className="text-sm text-muted">
              {property.area}, {property.city}, {property.state}
            </p>
          </div>
          <DemoBanner />
        </div>
      </div>

      <Card title={`Units (${units.length})`}>
        <ul className="divide-y divide-border">
          {units.map((unit) => {
            const lease = getActiveLease(unit.id);
            const status = rentStatus(unit);
            const openRepairs = getRepairsForUnit(unit.id).filter(
              (r) => r.status !== "confirmed",
            ).length;

            return (
              <li
                key={unit.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-head">
                    {unit.label}{" "}
                    <span className="font-normal text-muted">
                      · {unit.bedrooms} bed
                    </span>
                  </p>
                  <p className="text-sm text-muted">
                    {lease ? (
                      <>
                        {lease.tenantName} · {naira(lease.rentAmount)}/yr ·{" "}
                        {status === "paid" ? "next due " : "due "}
                        {shortDate(lease.dueDate)}
                      </>
                    ) : (
                      <>{naira(unit.rentAmount)}/yr · no active lease</>
                    )}
                    {openRepairs > 0 && (
                      <>
                        {" "}
                        ·{" "}
                        <span className="text-soon">
                          {openRepairs} open repair
                          {openRepairs > 1 ? "s" : ""}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <UnitStatusBadge status={unit.status} />
                  <RentBadge status={status} />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
