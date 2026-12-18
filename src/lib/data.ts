// Source-agnostic view loaders. Each returns a view model the screens render.
// In demo mode they compose the seed; when Supabase is configured they compose
// rows fetched under row-level security. Composition is identical for both.

import {
  properties as seedProperties,
  units as seedUnits,
  leases as seedLeases,
  payments as seedPayments,
  repairs as seedRepairs,
  expenses as seedExpenses,
  activity as seedActivity,
  DEMO_LANDLORD,
} from "./seed";
import type {
  Property,
  Unit,
  Lease,
  Payment,
  Repair,
  Expense,
  ActivityEntry,
  RentStatus,
} from "./types";
import { rentStatusFrom, computePortfolio, type Portfolio } from "./derive";
import { hasSupabase } from "./supabase/config";

export type { Portfolio };

interface Bundle {
  properties: Property[];
  units: Unit[];
  leases: Lease[];
  payments: Payment[];
  repairs: Repair[];
  expenses: Expense[];
  activity: ActivityEntry[];
  now: Date;
  landlord: string;
}

// Fixed reference date keeps the demo's "due soon / overdue" stable.
const DEMO_NOW = new Date("2026-12-18T12:00:00+01:00");

async function getBundle(): Promise<Bundle> {
  if (hasSupabase()) {
    const { fetchBundle, currentUserName } = await import("./supabase/queries");
    const [b, landlord] = await Promise.all([fetchBundle(), currentUserName()]);
    return { ...b, now: new Date(), landlord };
  }
  return {
    properties: seedProperties,
    units: seedUnits,
    leases: seedLeases,
    payments: seedPayments,
    repairs: seedRepairs,
    expenses: seedExpenses,
    activity: seedActivity,
    now: DEMO_NOW,
    landlord: DEMO_LANDLORD,
  };
}

/* helpers over a bundle */

function activeLease(b: Bundle, unitId: string): Lease | undefined {
  return b.leases.find((l) => l.unitId === unitId && l.status === "active");
}
function paidLeaseIds(b: Bundle): Set<string> {
  return new Set(
    b.payments.filter((p) => p.confirmedBy !== null).map((p) => p.leaseId),
  );
}
function isRepairOpen(r: Repair): boolean {
  return r.status !== "confirmed" && r.status !== "completed";
}

/* view models */

export interface UnitView {
  unit: Unit;
  lease?: Lease;
  status: RentStatus;
  openRepairs: number;
}
export interface PropertyCard {
  property: Property;
  units: number;
  occupied: number;
  overdue: number;
}
export interface RepairView {
  repair: Repair;
  tenantName?: string;
}
export interface ActivityView {
  entry: ActivityEntry;
  propertyName?: string;
}

/* loaders */

export async function landlordLabel(): Promise<string> {
  return (await getBundle()).landlord;
}

export async function loadPortfolio(): Promise<Portfolio> {
  const b = await getBundle();
  const leaseByUnit = new Map<string, Lease>();
  for (const u of b.units) {
    const l = activeLease(b, u.id);
    if (l) leaseByUnit.set(u.id, l);
  }
  return computePortfolio({
    propertyCount: b.properties.length,
    units: b.units,
    leaseByUnit,
    paidLeaseIds: paidLeaseIds(b),
    openRepairs: b.repairs.filter(isRepairOpen).length,
    now: b.now,
  });
}

export async function loadOpenRepairs(): Promise<RepairView[]> {
  const b = await getBundle();
  return b.repairs.filter((r) => r.status !== "confirmed").map((repair) => ({
    repair,
    tenantName: activeLease(b, repair.unitId)?.tenantName,
  }));
}

export async function loadRecentActivity(limit = 6): Promise<ActivityView[]> {
  const b = await getBundle();
  const byName = new Map(b.properties.map((p) => [p.id, p.name]));
  return [...b.activity]
    .sort((a, z) => new Date(z.at).getTime() - new Date(a.at).getTime())
    .slice(0, limit)
    .map((entry) => ({ entry, propertyName: byName.get(entry.propertyId) }));
}

export async function loadProperties(): Promise<PropertyCard[]> {
  const b = await getBundle();
  const paid = paidLeaseIds(b);
  return b.properties.map((property) => {
    const units = b.units.filter((u) => u.propertyId === property.id);
    const overdue = units.filter((u) => {
      const l = activeLease(b, u.id);
      return rentStatusFrom(l, l ? paid.has(l.id) : false, b.now) === "overdue";
    }).length;
    return {
      property,
      units: units.length,
      occupied: units.filter((u) => u.status === "occupied").length,
      overdue,
    };
  });
}

export async function loadProperty(
  id: string,
): Promise<{ property: Property; units: UnitView[] } | null> {
  const b = await getBundle();
  const property = b.properties.find((p) => p.id === id);
  if (!property) return null;
  const paid = paidLeaseIds(b);
  const units = b.units
    .filter((u) => u.propertyId === id)
    .map<UnitView>((unit) => {
      const lease = activeLease(b, unit.id);
      return {
        unit,
        lease,
        status: rentStatusFrom(lease, lease ? paid.has(lease.id) : false, b.now),
        openRepairs: b.repairs.filter(
          (r) => r.unitId === unit.id && r.status !== "confirmed",
        ).length,
      };
    });
  return { property, units };
}

// For generateStaticParams in demo mode only.
export function demoPropertyIds(): string[] {
  return seedProperties.map((p) => p.id);
}
