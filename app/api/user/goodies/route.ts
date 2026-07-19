import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { requireUserFromRequest } from "@/lib/serverAuth";

export async function GET(request: Request) {
  try {
    const user = await requireUserFromRequest(request);
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from("goodie_deliveries")
      .select(
        "id,status,created_at,goodie_set:monthly_goodie_sets(id,month_key,donation_card_pdf_path,recipe_card_pdf_path)",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const deliveries = await Promise.all(
      (data ?? []).map(async (row) => {
        const rawGoodieSet = row.goodie_set as
          | {
              id: string;
              month_key: string;
              donation_card_pdf_path: string;
              recipe_card_pdf_path: string;
            }
          | {
              id: string;
              month_key: string;
              donation_card_pdf_path: string;
              recipe_card_pdf_path: string;
            }[]
          | null;

        const goodieSet = (Array.isArray(rawGoodieSet)
          ? rawGoodieSet[0]
          : rawGoodieSet) as
          | {
              id: string;
              month_key: string;
              donation_card_pdf_path: string;
              recipe_card_pdf_path: string;
            }
          | null;

        if (!goodieSet) {
          return null;
        }

        const typedGoodieSet = goodieSet as {
          id: string;
          month_key: string;
          donation_card_pdf_path: string;
          recipe_card_pdf_path: string;
        };

        const donationSigned = await supabaseAdmin.storage
          .from("goodies")
          .createSignedUrl(typedGoodieSet.donation_card_pdf_path, 60 * 60);
        const recipeSigned = await supabaseAdmin.storage
          .from("goodies")
          .createSignedUrl(typedGoodieSet.recipe_card_pdf_path, 60 * 60);

        return {
          id: row.id,
          status: row.status,
          created_at: row.created_at,
          month_key: typedGoodieSet.month_key,
          donationCardUrl: donationSigned.error ? null : donationSigned.data.signedUrl,
          recipeCardUrl: recipeSigned.error ? null : recipeSigned.data.signedUrl,
        };
      }),
    );

    return NextResponse.json({ deliveries: deliveries.filter(Boolean) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not fetch goodies.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
