// Domain types for Tenance. These mirror the database schema in
// supabase/migrations so the seed layer and a future Supabase layer share shapes.

export type UnitStatus = "occupied" | "vacant" | "maintenance" | "reserved";
export type RentStatus = "paid" | "due_soon" | "overdue" | "vacant";
export type RepairStatus =
  | "submitted"
  | "reviewed"
  | "approved"
  | "assigned"
  | "in_progress"
  | "completed"
  | "confirmed";
export type ExpenseStatus = "pending" | "approved" | "rejected";

export interface Property {
  id: string;
  name: string;
  area: string;
  city: string;
  state: string;
}

export interface Unit {
  id: string;
  propertyId: string;
  label: string;
  bedrooms: number;
  rentAmount: number; // annual, in kobo-free naira
  status: UnitStatus;
}

export interface Lease {
  id: string;
  unitId: string;
  tenantName: string;
  rentAmount: number;
  startDate: string; // ISO
  dueDate: string; // ISO — next rent due
  status: "active" | "ended";
}

export interface Payment {
  id: string;
  leaseId: string;
  amount: number;
  period: string; // human label, e.g. "2026 annual"
  confirmedBy: string | null; // null = not confirmed (never from a screenshot)
  confirmedAt: string | null;
}

export interface Repair {
  id: string;
  ref: string;
  unitId: string;
  description: string;
  reportedBy: string;
  estimatedCost: number | null;
  status: RepairStatus;
  createdAt: string;
}

export interface Expense {
  id: string;
  propertyId: string;
  unitId: string | null;
  description: string;
  amount: number;
  submittedBy: string;
  status: ExpenseStatus;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  propertyId: string;
  at: string; // ISO
}
