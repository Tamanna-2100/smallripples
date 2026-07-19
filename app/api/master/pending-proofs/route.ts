import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { requireMasterFromRequest } from "@/lib/serverAuth";

export async function GET(request: Request) {
  try {
    await requireMasterFromRequest(request);
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from("proof_submissions")
      .select("id,user_id,ngo_id,file_name,status,created_at,storage_path")
      .eq("status", "pending_approval")
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) {
      throw error;
    }

    const userIds = [...new Set((data ?? []).map((row) => row.user_id))];
    let profilesMap: Record<string, string> = {};

    if (userIds.length > 0) {
      const { data: profilesData } = await supabaseAdmin
        .from("profiles")
        .select("id, email")
        .in("id", userIds);

      if (profilesData) {
        profilesMap = profilesData.reduce((acc, row) => {
          acc[row.id] = row.email;
          return acc;
        }, {} as Record<string, string>);
      }
    }

    const queue = await Promise.all(
      (data ?? []).map(async (row) => {
        let signedProofUrl: string | null = null;

        if (row.storage_path) {
          const signed = await supabaseAdmin.storage
            .from("proofs")
            .createSignedUrl(row.storage_path, 60 * 30);

          if (!signed.error) {
            signedProofUrl = signed.data.signedUrl;
          }
        }

        return {
          ...row,
          user_email: profilesMap[row.user_id] ?? "Unknown User",
          signedProofUrl,
        };
      }),
    );

    return NextResponse.json({ queue });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load pending proofs.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
