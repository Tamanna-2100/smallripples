import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const globalForAdmin = globalThis as unknown as {
  adminClient: SupabaseClient | null;
};

export function getSupabaseAdmin(): SupabaseClient {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://prmxfhxmgbgttkaiyhsy.supabase.co";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for admin operations.");
  }

  if (!globalForAdmin.adminClient) {
    globalForAdmin.adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return globalForAdmin.adminClient;
}
