import Link from "next/link";
import {
  getPortfolio,
  getRecentActivity,
  getOpenRepairs,
  getProperty,
  getActiveLease,
  demoNow,
} from "@/lib/data";
import { naira, relativeTime } from "@/lib/format";
import {
  StatCard,
  Card,
  RepairStatusBadge,
  DemoBanner,
} from "@/components/ui";

export default function DashboardPage() {
  const p = getPortfolio();
  const activity = getRecentActivity();
  const repairs = getOpenRepairs();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-head">Overview</h1>
        <DemoBanner />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Occupancy"
          value={`${p.occupied}/${p.units}`}
          sub={`${Math.round(p.occupancyRate * 100)}% of units occupied`}
        />
        <StatCard
          label="Rent collected"
          value={naira(p.rentCollected)}
          sub={`of ${naira(p.rentExpected)} expected`}
        />
        <StatCard
          label="Overdue"
          value={naira(p.rentOverdue)}
          sub={p.dueSoon ? `${p.dueSoon} more due soon` : "none due soon"}
        />
        <StatCard
          label="Open repairs"
          value={String(p.openRepairs)}
          sub={`${p.properties} properties`}
        />
      </div>

      <Card title="Repairs needing attention">
        {repairs.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted">Nothing open right now.</p>
        ) : (
          <ul className="divide-y divide-border">
            {repairs.map((r) => {
              const lease = getActiveLease(r.unitId);
              return (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-head">
                      {r.ref} · {r.description}
                    </p>
                    <p className="text-xs text-muted">
                      {r.reportedBy}
                      {r.estimatedCost
                        ? ` · estimate ${naira(r.estimatedCost)}`
                        : ""}
                      {lease ? ` · ${lease.tenantName}` : ""}
                    </p>
                  </div>
                  <RepairStatusBadge status={r.status} />
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="Recent activity">
        <ul className="divide-y divide-border">
          {activity.map((a) => {
            const prop = getProperty(a.propertyId);
            return (
              <li key={a.id} className="px-4 py-3">
                <p className="text-sm text-head">{a.action}</p>
                <p className="text-xs text-muted">
                  {a.actor}
                  {prop ? ` · ${prop.name}` : ""} ·{" "}
                  {relativeTime(a.at, demoNow)}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      <p className="text-sm text-muted">
        <Link href="/properties" className="font-medium text-navy-700 underline">
          View all properties
        </Link>
      </p>
    </div>
  );
}
