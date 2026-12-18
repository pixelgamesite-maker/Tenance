// Demo data — clearly fictional. Not real tenants, properties, or payments.
// This is what the dashboard renders until Supabase is wired in (see README).
// One landlord ("Chidi", based abroad) with two Port Harcourt properties.

import type {
  Property,
  Unit,
  Lease,
  Payment,
  Repair,
  Expense,
  ActivityEntry,
} from "./types";

export const DEMO_LANDLORD = "Chidi Okeke";

export const properties: Property[] = [
  {
    id: "p-sunrise",
    name: "Sunrise Apartments",
    area: "Rumuola",
    city: "Port Harcourt",
    state: "Rivers",
  },
  {
    id: "p-palm",
    name: "Palm Court",
    area: "Woji",
    city: "Port Harcourt",
    state: "Rivers",
  },
];

export const units: Unit[] = [
  // Sunrise — 4 units
  { id: "u-s1", propertyId: "p-sunrise", label: "Flat 1", bedrooms: 2, rentAmount: 800000, status: "occupied" },
  { id: "u-s2", propertyId: "p-sunrise", label: "Flat 2", bedrooms: 2, rentAmount: 800000, status: "occupied" },
  { id: "u-s3", propertyId: "p-sunrise", label: "Flat 3", bedrooms: 1, rentAmount: 600000, status: "vacant" },
  { id: "u-s4", propertyId: "p-sunrise", label: "Flat 4", bedrooms: 3, rentAmount: 1100000, status: "occupied" },
  // Palm Court — 3 units
  { id: "u-p1", propertyId: "p-palm", label: "Unit A", bedrooms: 1, rentAmount: 650000, status: "occupied" },
  { id: "u-p2", propertyId: "p-palm", label: "Unit B", bedrooms: 2, rentAmount: 900000, status: "maintenance" },
  { id: "u-p3", propertyId: "p-palm", label: "Unit C", bedrooms: 2, rentAmount: 900000, status: "occupied" },
];

export const leases: Lease[] = [
  { id: "l-s1", unitId: "u-s1", tenantName: "Ada Obi", rentAmount: 800000, startDate: "2026-08-03", dueDate: "2027-08-03", status: "active" },
  { id: "l-s2", unitId: "u-s2", tenantName: "Emeka Nwosu", rentAmount: 800000, startDate: "2026-02-15", dueDate: "2027-02-15", status: "active" },
  { id: "l-s4", unitId: "u-s4", tenantName: "Bisi Adeyemi", rentAmount: 1100000, startDate: "2025-11-30", dueDate: "2026-11-30", status: "active" },
  { id: "l-p1", unitId: "u-p1", tenantName: "Tunde Bello", rentAmount: 650000, startDate: "2026-06-01", dueDate: "2027-06-01", status: "active" },
  { id: "l-p3", unitId: "u-p3", tenantName: "Grace Eze", rentAmount: 900000, startDate: "2026-09-20", dueDate: "2027-09-20", status: "active" },
];

export const payments: Payment[] = [
  { id: "pay-1", leaseId: "l-s1", amount: 800000, period: "2026 annual", confirmedBy: DEMO_LANDLORD, confirmedAt: "2026-08-03" },
  { id: "pay-2", leaseId: "l-p1", amount: 650000, period: "2026 annual", confirmedBy: DEMO_LANDLORD, confirmedAt: "2026-06-01" },
  { id: "pay-3", leaseId: "l-p3", amount: 900000, period: "2026 annual", confirmedBy: DEMO_LANDLORD, confirmedAt: "2026-09-20" },
  // l-s2 due soon, l-s4 overdue — intentionally unconfirmed
];

export const repairs: Repair[] = [
  { id: "r-1", ref: "R-102", unitId: "u-s2", description: "Leaking kitchen pipe", reportedBy: "Emeka Nwosu (tenant)", estimatedCost: 35000, status: "reviewed", createdAt: "2026-12-16" },
  { id: "r-2", ref: "R-101", unitId: "u-p2", description: "Broken gate lock", reportedBy: "Caretaker", estimatedCost: 12000, status: "confirmed", createdAt: "2026-12-10" },
  { id: "r-3", ref: "R-103", unitId: "u-s4", description: "Faulty ceiling fan", reportedBy: "Bisi Adeyemi (tenant)", estimatedCost: 18000, status: "submitted", createdAt: "2026-12-17" },
];

export const expenses: Expense[] = [
  { id: "e-1", propertyId: "p-palm", unitId: "u-p2", description: "Replacement gate lock + labour", amount: 12000, submittedBy: "Caretaker", status: "approved", createdAt: "2026-12-11" },
  { id: "e-2", propertyId: "p-sunrise", unitId: null, description: "Compound cleaning (December)", amount: 15000, submittedBy: "Caretaker", status: "pending", createdAt: "2026-12-15" },
];

export const activity: ActivityEntry[] = [
  { id: "a-1", actor: "Emeka Nwosu", action: "Reported a repair (R-102, leaking pipe) with photos", propertyId: "p-sunrise", at: "2026-12-16T09:12:00+01:00" },
  { id: "a-2", actor: "Caretaker", action: "Submitted December cleaning expense (₦15,000)", propertyId: "p-sunrise", at: "2026-12-15T16:40:00+01:00" },
  { id: "a-3", actor: "Caretaker", action: "Uploaded inspection photos for Flat 3", propertyId: "p-sunrise", at: "2026-12-14T11:05:00+01:00" },
  { id: "a-4", actor: DEMO_LANDLORD, action: "Confirmed ₦900,000 rent for Unit C", propertyId: "p-palm", at: "2026-09-20T10:00:00+01:00" },
];
