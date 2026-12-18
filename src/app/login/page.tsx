import Link from "next/link";
import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/config";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  // In demo mode there is no auth — go straight to the workspace.
  if (!hasSupabase()) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-bold text-head">Sign in to Tenance</h1>
        <p className="mt-1 text-sm text-muted">Landlord workspace</p>
      </div>
      <AuthForm mode="signin" />
      <p className="text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-medium text-navy-700 underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
