// Pure derivation shared by both data sources (seed and Supabase), so rent
// status and portfolio totals are computed the same way everywhere.

import type { Unit, Lease, RentStatus } from "./types";

export function rentStatusFrom(
  lease: Lease | undefined,
  isPaid: boolean,
  now: Date,
): RentStatus {
  if (!lease) return "vacant";
  if (isPaid) return "paid";
  const due = new Date(lease.dueDate);
  if (due < now) return "overdue";
  const soon = new Date(now);
  soon.setMonth(soon.getMonth() + 3);
  if (due <= soon) return "due_soon";
  return "paid";
}

export interface Portfolio {
  properties: number;
  units: number;
  occupied: number;
  vacant: number;
  occupancyRate: number;
  rentExpected: number;
  rentCollected: number;
  rentOverdue: number;
  openRepairs: number;
  dueSoon: number;
}

export function computePortfolio(args: {
  propertyCount: number;
  units: Unit[];
  leaseByUnit: Map<string, Lease>;
  paidLeaseIds: Set<string>;
  openRepairs: number;
  now: Date;
}): Portfolio {
  const { propertyCount, units, leaseByUnit, paidLeaseIds, openRepairs, now } =
    args;
  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;

  let rentExpected = 0;
  let rentCollected = 0;
  let rentOverdue = 0;
  let dueSoon = 0;

  for (const u of units) {
    const lease = leaseByUnit.get(u.id);
    if (!lease) continue;
    rentExpected += lease.rentAmount;
    const status = rentStatusFrom(lease, paidLeaseIds.has(lease.id), now);
    if (status === "paid") rentCollected += lease.rentAmount;
    if (status === "overdue") rentOverdue += lease.rentAmount;
    if (status === "due_soon") dueSoon += 1;
  }

  return {
    properties: propertyCount,
    units: units.length,
    occupied,
    vacant,
    occupancyRate: units.length ? occupied / units.length : 0,
    rentExpected,
    rentCollected,
    rentOverdue,
    openRepairs,
    dueSoon,
  };
}
