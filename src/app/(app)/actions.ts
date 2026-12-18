"use server";

import { revalidatePath } from "next/cache";
import { hasSupabase } from "@/lib/supabase/config";

export interface ActionResult {
  ok: boolean;
  message: string;
}

// Confirm a rent payment. A payment is only ever confirmed by an authorized
// person here (row-level security enforces the role) — never from a screenshot.
export async function confirmPayment(
  leaseId: string,
  amount: number,
  period: string,
): Promise<ActionResult> {
  if (!hasSupabase()) {
    return {
      ok: false,
      message: "Demo mode — connect Supabase to record real payments.",
    };
  }

  const { createClient } = await import("@/lib/supabase/server");
  const sb = await createClient();

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return { ok: false, message: "Please sign in again." };

  // RLS allows this insert only for a landlord/authorized manager on the
  // property that owns this lease.
  const { error } = await sb.from("payments").insert({
    lease_id: leaseId,
    amount,
    period,
    method: "manual",
    confirmed_by: user.id,
    confirmed_at: new Date().toISOString(),
  });

  if (error) return { ok: false, message: error.message };

  // Find the property for the activity log (and to revalidate its page).
  const { data: lease } = await sb
    .from("leases")
    .select("unit_id, units(property_id)")
    .eq("id", leaseId)
    .single();
  const propertyId = (lease?.units as { property_id?: string } | null)
    ?.property_id;

  if (propertyId) {
    await sb.from("activity_logs").insert({
      actor_id: user.id,
      action: `Confirmed ${period} rent (₦${amount.toLocaleString("en-NG")})`,
      entity: "payment",
      property_id: propertyId,
    });
    revalidatePath(`/properties/${propertyId}`);
  }
  revalidatePath("/dashboard");

  return { ok: true, message: "Payment confirmed." };
}
