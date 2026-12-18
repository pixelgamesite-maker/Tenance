// The app runs in two modes:
//  - "demo"     — no Supabase env set: screens render the seed data, no auth.
//  - "supabase" — env set: real auth, real queries, row-level security.
// This keeps `npm run dev` working with zero setup while the real backend
// is a drop-in once the project exists.

export function hasSupabase(): boolean {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function supabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL!;
}

export function supabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
}
