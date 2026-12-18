import type { RentStatus, UnitStatus, RepairStatus } from "@/lib/types";

const RENT_LABEL: Record<RentStatus, string> = {
  paid: "Paid",
  due_soon: "Due soon",
  overdue: "Overdue",
  vacant: "Vacant",
};

// Status pill. Colour is always paired with a text label (never colour alone).
export function RentBadge({ status }: { status: RentStatus }) {
  const styles: Record<RentStatus, string> = {
    paid: "bg-ok-bg text-ok",
    due_soon: "bg-soon-bg text-soon",
    overdue: "bg-late-bg text-late",
    vacant: "bg-bg text-muted",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {RENT_LABEL[status]}
    </span>
  );
}

const UNIT_LABEL: Record<UnitStatus, string> = {
  occupied: "Occupied",
  vacant: "Vacant",
  maintenance: "Maintenance",
  reserved: "Reserved",
};

export function UnitStatusBadge({ status }: { status: UnitStatus }) {
  const styles: Record<UnitStatus, string> = {
    occupied: "bg-ok-bg text-ok",
    vacant: "bg-bg text-muted",
    maintenance: "bg-soon-bg text-soon",
    reserved: "bg-bg text-navy-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {UNIT_LABEL[status]}
    </span>
  );
}

const REPAIR_LABEL: Record<RepairStatus, string> = {
  submitted: "Submitted",
  reviewed: "Reviewed",
  approved: "Approved",
  assigned: "Assigned",
  in_progress: "In progress",
  completed: "Completed",
  confirmed: "Confirmed",
};

export function RepairStatusBadge({ status }: { status: RepairStatus }) {
  const done = status === "confirmed" || status === "completed";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        done ? "bg-ok-bg text-ok" : "bg-soon-bg text-soon"
      }`}
    >
      {REPAIR_LABEL[status]}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-head">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface">
      <h2 className="border-b border-border px-4 py-3 text-sm font-semibold text-head">
        {title}
      </h2>
      {children}
    </section>
  );
}

// Honest labelling: the brief requires demo data be clearly distinguished.
export function DemoBanner() {
  return (
    <div className="rounded-lg border border-soon/40 bg-soon-bg px-3 py-2 text-xs text-soon">
      Demo data — fictional properties, tenants and payments for preview only.
    </div>
  );
}
