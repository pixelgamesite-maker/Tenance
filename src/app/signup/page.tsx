import Link from "next/link";
import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/config";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  if (!hasSupabase()) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-bold text-head">Create your account</h1>
        <p className="mt-1 text-sm text-muted">
          Start managing your properties on Tenance.
        </p>
      </div>
      <AuthForm mode="signup" />
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-navy-700 underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
