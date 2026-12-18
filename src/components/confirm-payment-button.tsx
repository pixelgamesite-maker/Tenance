"use client";

import { useState, useTransition } from "react";
import { confirmPayment } from "@/app/(app)/actions";

export function ConfirmPaymentButton({
  leaseId,
  amount,
  period,
}: {
  leaseId: string;
  amount: number;
  period: string;
}) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);

  return (
    <span className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await confirmPayment(leaseId, amount, period);
            setNote(res.message);
          })
        }
        className="rounded-lg bg-orange px-3 py-1.5 text-xs font-semibold text-orange-ink disabled:opacity-60"
      >
        {pending ? "Confirming…" : "Confirm payment"}
      </button>
      {note && <span className="text-xs text-muted">{note}</span>}
    </span>
  );
}
