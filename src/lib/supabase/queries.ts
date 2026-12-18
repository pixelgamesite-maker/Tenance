import { createClient } from "./server";
import type {
  Property,
  Unit,
  Lease,
  Payment,
  Repair,
  Expense,
  ActivityEntry,
} from "@/lib/types";

// Everything the signed-in user is allowed to see (row-level security scopes
// each query). Fetched as one bundle, then composed into view models in data.ts.
export interface Bundle {
  properties: Property[];
  units: Unit[];
  leases: Lease[];
  payments: Payment[];
  repairs: Repair[];
  expenses: Expense[];
  activity: ActivityEntry[];
}

export async function fetchBundle(): Promise<Bundle> {
  const sb = await createClient();

  const [props, units, leases, payments, repairs, expenses, activity] =
    await Promise.all([
      sb.from("properties").select("*"),
      sb.from("units").select("*"),
      sb.from("leases").select("*"),
      sb.from("payments").select("*"),
      sb.from("repair_requests").select("*"),
      sb.from("expenses").select("*"),
      sb.from("activity_logs").select("*").order("at", { ascending: false }),
    ]);

  return {
    properties: (props.data ?? []).map(mapProperty),
    units: (units.data ?? []).map(mapUnit),
    leases: (leases.data ?? []).map(mapLease),
    payments: (payments.data ?? []).map(mapPayment),
    repairs: (repairs.data ?? []).map(mapRepair),
    expenses: (expenses.data ?? []).map(mapExpense),
    activity: (activity.data ?? []).map(mapActivity),
  };
}

export async function currentUserName(): Promise<string> {
  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return "";
  const { data } = await sb
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();
  return data?.full_name ?? user.email ?? "";
}

/* row → domain mappers (snake_case → camelCase, numeric → number) */

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));

function mapProperty(r: Row): Property {
  return {
    id: str(r.id),
    name: str(r.name),
    area: str(r.area),
    city: str(r.city),
    state: str(r.state),
  };
}
function mapUnit(r: Row): Unit {
  return {
    id: str(r.id),
    propertyId: str(r.property_id),
    label: str(r.label),
    bedrooms: num(r.bedrooms),
    rentAmount: num(r.rent_amount),
    status: r.status as Unit["status"],
  };
}
function mapLease(r: Row): Lease {
  return {
    id: str(r.id),
    unitId: str(r.unit_id),
    tenantName: str(r.tenant_name),
    rentAmount: num(r.rent_amount),
    startDate: str(r.start_date),
    dueDate: str(r.due_date),
    status: r.status as Lease["status"],
  };
}
function mapPayment(r: Row): Payment {
  return {
    id: str(r.id),
    leaseId: str(r.lease_id),
    amount: num(r.amount),
    period: str(r.period),
    confirmedBy: r.confirmed_by ? str(r.confirmed_by) : null,
    confirmedAt: r.confirmed_at ? str(r.confirmed_at) : null,
  };
}
function mapRepair(r: Row): Repair {
  return {
    id: str(r.id),
    ref: str(r.id).slice(0, 8),
    unitId: str(r.unit_id),
    description: str(r.description),
    reportedBy: str(r.reported_by),
    estimatedCost: r.estimated_cost == null ? null : num(r.estimated_cost),
    status: r.status as Repair["status"],
    createdAt: str(r.created_at),
  };
}
function mapExpense(r: Row): Expense {
  return {
    id: str(r.id),
    propertyId: str(r.property_id),
    unitId: r.unit_id ? str(r.unit_id) : null,
    description: str(r.description),
    amount: num(r.amount),
    submittedBy: str(r.submitted_by),
    status: r.status as Expense["status"],
    createdAt: str(r.created_at),
  };
}
function mapActivity(r: Row): ActivityEntry {
  return {
    id: str(r.id),
    actor: str(r.actor_id),
    action: str(r.action),
    propertyId: str(r.property_id),
    at: str(r.at),
  };
}
