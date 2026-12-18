import Link from "next/link";
import {
  loadPortfolio,
  loadRecentActivity,
  loadOpenRepairs,
} from "@/lib/data";
import { naira, relativeTime } from "@/lib/format";
import { StatCard, Card, RepairStatusBadge, DemoBanner } from "@/components/ui";
import { hasSupabase } from "@/lib/supabase/config";

export default async function DashboardPage() {
  const [p, activity, repairs] = await Promise.all([
    loadPortfolio(),
    loadRecentActivity(),
    loadOpenRepairs(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-head">Overview</h1>
        {!hasSupabase() && <DemoBanner />}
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
            {repairs.map(({ repair, tenantName }) => (
              <li
                key={repair.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-head">
                    {repair.ref} · {repair.description}
                  </p>
                  <p className="text-xs text-muted">
                    {repair.reportedBy}
                    {repair.estimatedCost
                      ? ` · estimate ${naira(repair.estimatedCost)}`
                      : ""}
                    {tenantName ? ` · ${tenantName}` : ""}
                  </p>
                </div>
                <RepairStatusBadge status={repair.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Recent activity">
        <ul className="divide-y divide-border">
          {activity.map(({ entry, propertyName }) => (
            <li key={entry.id} className="px-4 py-3">
              <p className="text-sm text-head">{entry.action}</p>
              <p className="text-xs text-muted">
                {entry.actor}
                {propertyName ? ` · ${propertyName}` : ""} ·{" "}
                {relativeTime(entry.at)}
              </p>
            </li>
          ))}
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
