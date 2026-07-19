import { NextResponse } from "next/server";
import { dispatchGoodieToUserForMonth, getMonthKey } from "@/lib/goodieDispatch";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { requireMasterFromRequest } from "@/lib/serverAuth";

interface ReviewPayload {
  submissionId: string;
  action: "approved" | "rejected";
}

export async function POST(request: Request) {
  try {
    const masterUser = await requireMasterFromRequest(request);
    const body = (await request.json()) as ReviewPayload;

    if (!body?.submissionId || !body?.action) {
      return NextResponse.json({ error: "submissionId and action are required." }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: submission, error: submissionError } = await supabaseAdmin
      .from("proof_submissions")
      .select("id,user_id,storage_path,status")
      .eq("id", body.submissionId)
      .single();

    if (submissionError || !submission) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    if (submission.status !== "pending_approval") {
      return NextResponse.json({ error: "Submission already reviewed." }, { status: 400 });
    }

    const updatePayload: {
      status: "approved" | "rejected";
      reviewer_user_id: string;
      approved_at: string | null;
      proof_deleted?: boolean;
      proof_url?: null;
    } = {
      status: body.action,
      reviewer_user_id: masterUser.id,
      approved_at: body.action === "approved" ? new Date().toISOString() : null,
    };

    if (body.action === "approved" && submission.storage_path) {
      const removeResult = await supabaseAdmin.storage.from("proofs").remove([submission.storage_path]);

      if (removeResult.error) {
        return NextResponse.json(
          { error: `Could not delete approved proof file: ${removeResult.error.message}` },
          { status: 500 },
        );
      }

      updatePayload.proof_deleted = true;
      updatePayload.proof_url = null;
    }

    const { error: updateError } = await supabaseAdmin
      .from("proof_submissions")
      .update(updatePayload)
      .eq("id", submission.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (body.action === "approved") {
      await dispatchGoodieToUserForMonth(getMonthKey(), submission.user_id);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not review proof.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
