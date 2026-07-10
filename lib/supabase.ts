import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Export a properly-typed client that is null when env vars are missing.
// Consumers must guard with `if (!supabase)` before making API calls.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

if (!supabase) {
  console.error(
    "[smallripples] Missing Supabase environment variables.\n" +
      "Create a .env.local file (see .env.local.example) with:\n" +
      "  NEXT_PUBLIC_SUPABASE_URL=<your-project-url>\n" +
      "  NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>"
  );
}
