// Data accessors. Today these read the in-repo seed; the signatures are written
// so a Supabase-backed implementation can replace the bodies without touching
// the screens. "Now" is injected so rent status is deterministic in the demo.

import {
  properties,
  units,
  leases,
  payments,
  repairs,
  activity,
  DEMO_LANDLORD,
} from "./seed";
import type { Property, Unit, Lease, RentStatus, Repair } from "./types";

// Fixed reference date so the demo's "due soon / overdue" stays stable.
const DEMO_NOW = new Date("2026-12-18T12:00:00+01:00");

export function landlordName(): string {
  return DEMO_LANDLORD;
}

export function getProperties(): Property[] {
  return properties;
}

export function getProperty(id: string): Property | undefined {
  return properties.find((p) => p.id === id);
}

export function getUnits(propertyId: string): Unit[] {
  return units.filter((u) => u.propertyId === propertyId);
}

export function getActiveLease(unitId: string): Lease | undefined {
  return leases.find((l) => l.unitId === unitId && l.status === "active");
}

function isPaid(leaseId: string): boolean {
  return payments.some((p) => p.leaseId === leaseId && p.confirmedBy !== null);
}

// Rent status for a unit, derived from lease + confirmed payments + due date.
export function rentStatus(unit: Unit, now: Date = DEMO_NOW): RentStatus {
  const lease = getActiveLease(unit.id);
  if (!lease) return "vacant";
  if (isPaid(lease.id)) return "paid";
  const due = new Date(lease.dueDate);
  if (due < now) return "overdue";
  const soon = new Date(now);
  soon.setMonth(soon.getMonth() + 3);
  if (due <= soon) return "due_soon";
  return "paid"; // confirmed-or-not-yet-due reads as current
}

export interface Portfolio {
  properties: number;
  units: number;
  occupied: number;
  vacant: number;
  occupancyRate: number; // 0..1
  rentExpected: number;
  rentCollected: number;
  rentOverdue: number;
  openRepairs: number;
  dueSoon: number;
}

export function getPortfolio(now: Date = DEMO_NOW): Portfolio {
  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;

  let rentExpected = 0;
  let rentCollected = 0;
  let rentOverdue = 0;
  let dueSoon = 0;

  for (const u of units) {
    const lease = getActiveLease(u.id);
    if (!lease) continue;
    rentExpected += lease.rentAmount;
    const status = rentStatus(u, now);
    if (status === "paid") rentCollected += lease.rentAmount;
    if (status === "overdue") rentOverdue += lease.rentAmount;
    if (status === "due_soon") dueSoon += 1;
  }

  const openRepairs = repairs.filter(
    (r) => r.status !== "confirmed" && r.status !== "completed",
  ).length;

  return {
    properties: properties.length,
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

export function getRecentActivity(limit = 6) {
  return [...activity]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, limit);
}

export function getOpenRepairs(): Repair[] {
  return repairs.filter((r) => r.status !== "confirmed");
}

export function getRepairsForUnit(unitId: string): Repair[] {
  return repairs.filter((r) => r.unitId === unitId);
}

export const demoNow = DEMO_NOW;
