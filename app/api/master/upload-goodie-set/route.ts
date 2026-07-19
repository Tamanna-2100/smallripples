import { NextResponse } from "next/server";
import { dispatchGoodiesForApprovedUsers, getMonthKey } from "@/lib/goodieDispatch";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { requireMasterFromRequest } from "@/lib/serverAuth";

function sanitizeFileName(name: string): string {
  return name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9_.-]/g, "").toLowerCase();
}

export async function POST(request: Request) {
  try {
    const masterUser = await requireMasterFromRequest(request);
    const formData = await request.formData();

    const monthKeyInput = (formData.get("monthKey") as string | null) ?? getMonthKey();
    const monthKey = /^\d{4}-\d{2}$/.test(monthKeyInput) ? monthKeyInput : getMonthKey();

    const donationCardFile = formData.get("donationCard") as File | null;
    const recipeCardFile = formData.get("recipeCard") as File | null;

    if (!donationCardFile || !recipeCardFile) {
      return NextResponse.json({ error: "Both donation card and recipe card PDFs are required." }, { status: 400 });
    }

    if (donationCardFile.type !== "application/pdf" || recipeCardFile.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are allowed for monthly goodies." }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const donationPath = `${monthKey}/donation-card-${Date.now()}-${sanitizeFileName(donationCardFile.name)}`;
    const recipePath = `${monthKey}/recipe-card-${Date.now()}-${sanitizeFileName(recipeCardFile.name)}`;

    const donationUpload = await supabaseAdmin.storage.from("goodies").upload(donationPath, donationCardFile, {
      upsert: false,
      contentType: "application/pdf",
    });

    if (donationUpload.error) {
      return NextResponse.json({ error: donationUpload.error.message }, { status: 500 });
    }

    const recipeUpload = await supabaseAdmin.storage.from("goodies").upload(recipePath, recipeCardFile, {
      upsert: false,
      contentType: "application/pdf",
    });

    if (recipeUpload.error) {
      return NextResponse.json({ error: recipeUpload.error.message }, { status: 500 });
    }

    const monthDate = `${monthKey}-01`;
    const { data: existingSet } = await supabaseAdmin
      .from("monthly_goodie_sets")
      .select("id")
      .eq("month_key", monthDate)
      .maybeSingle();

    if (existingSet?.id) {
      const { error: updateError } = await supabaseAdmin
        .from("monthly_goodie_sets")
        .update({
          donation_card_pdf_path: donationPath,
          recipe_card_pdf_path: recipePath,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingSet.id);

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
    } else {
      const { error: insertError } = await supabaseAdmin.from("monthly_goodie_sets").insert({
        month_key: monthDate,
        donation_card_pdf_path: donationPath,
        recipe_card_pdf_path: recipePath,
        created_by_user_id: masterUser.id,
      });

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    const dispatchedCount = await dispatchGoodiesForApprovedUsers(monthKey);

    return NextResponse.json({ ok: true, dispatchedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
