"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
}

// Ensures a profiles row exists for the signed-in user (RLS lets a user
// create only their own). Safe to call repeatedly.
async function ensureProfile(fullName?: string) {
  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return;
  await sb.from("profiles").upsert(
    {
      id: user.id,
      full_name:
        fullName ||
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Landlord",
    },
    { onConflict: "id" },
  );
}

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  await ensureProfile();
  redirect("/dashboard");
}

export async function signInWithGoogle() {
  const sb = await createClient();
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  if (data.url) redirect(data.url);
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "");
  const sb = await createClient();
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) return { error: error.message };
  // If email confirmation is off, a session exists now and we can seed the profile.
  if (data.session) {
    await ensureProfile(fullName);
    redirect("/dashboard");
  }
  // Otherwise ask them to confirm their email, then sign in.
  redirect("/login?check_email=1");
}
