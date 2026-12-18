"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/auth-actions";

const initial: AuthState = {};

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {mode === "signup" && (
        <label className="text-sm">
          <span className="text-muted">Full name</span>
          <input
            name="full_name"
            required
            autoComplete="name"
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
          />
        </label>
      )}
      <label className="text-sm">
        <span className="text-muted">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>
      <label className="text-sm">
        <span className="text-muted">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>

      {state.error && <p className="text-sm text-late">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-orange-ink disabled:opacity-60"
      >
        {pending
          ? "Please wait…"
          : mode === "signin"
            ? "Sign in"
            : "Create account"}
      </button>
    </form>
  );
}
