import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseAnonKey } from "./config";

// Browser Supabase client for Client Components. Call only when configured.
export function createClient() {
  return createBrowserClient(supabaseUrl(), supabaseAnonKey());
}
