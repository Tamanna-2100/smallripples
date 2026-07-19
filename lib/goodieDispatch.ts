import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

function monthRangeFromKey(monthKey: string): { startIso: string; endIso: string } {
  const [yearText, monthText] = monthKey.split("-");
  const year = Number(yearText);
  const month = Number(monthText);

  if (!year || !month || month < 1 || month > 12) {
    throw new Error("monthKey must use YYYY-MM format.");
  }

  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  };
}

export async function dispatchGoodiesForApprovedUsers(monthKey: string): Promise<number> {
  const supabaseAdmin = getSupabaseAdmin();

  const { data: goodieSet, error: setError } = await supabaseAdmin
    .from("monthly_goodie_sets")
    .select("id")
    .eq("month_key", `${monthKey}-01`)
    .maybeSingle();

  if (setError) {
    throw setError;
  }

  if (!goodieSet?.id) {
    return 0;
  }

  const { startIso, endIso } = monthRangeFromKey(monthKey);

  const { data: approvedRows, error: approvedError } = await supabaseAdmin
    .from("proof_submissions")
    .select("user_id")
    .eq("status", "approved")
    .gte("approved_at", startIso)
    .lt("approved_at", endIso);

  if (approvedError) {
    throw approvedError;
  }

  const userIds = Array.from(new Set((approvedRows ?? []).map((row) => row.user_id)));

  if (userIds.length === 0) {
    return 0;
  }

  const payload = userIds.map((userId) => ({
    user_id: userId,
    goodie_set_id: goodieSet.id,
    status: "available",
  }));

  const { error: deliveryError } = await supabaseAdmin
    .from("goodie_deliveries")
    .upsert(payload, { onConflict: "user_id,goodie_set_id", ignoreDuplicates: true });

  if (deliveryError) {
    throw deliveryError;
  }

  return payload.length;
}

export async function dispatchGoodieToUserForMonth(monthKey: string, userId: string): Promise<void> {
  const supabaseAdmin = getSupabaseAdmin();

  const { data: goodieSet, error } = await supabaseAdmin
    .from("monthly_goodie_sets")
    .select("id")
    .eq("month_key", `${monthKey}-01`)
    .maybeSingle();

  if (error || !goodieSet?.id) {
    return;
  }

  const { error: upsertError } = await supabaseAdmin.from("goodie_deliveries").upsert(
    {
      user_id: userId,
      goodie_set_id: goodieSet.id,
      status: "available",
    },
    { onConflict: "user_id,goodie_set_id", ignoreDuplicates: true },
  );

  if (upsertError) {
    throw upsertError;
  }
}

export function getMonthKey(date = new Date()): string {
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}`;
}
