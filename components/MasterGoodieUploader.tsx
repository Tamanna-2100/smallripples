"use client";

import { useMemo, useState, useTransition } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface MasterGoodieUploaderProps {
  currentUser: User | null;
}

function thisMonthKey(): string {
  const now = new Date();
  const month = `${now.getUTCMonth() + 1}`.padStart(2, "0");
  return `${now.getUTCFullYear()}-${month}`;
}

export function MasterGoodieUploader({ currentUser }: MasterGoodieUploaderProps) {
  const masterEmail = process.env.NEXT_PUBLIC_MASTER_USER_EMAIL;
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [monthKey, setMonthKey] = useState(thisMonthKey());
  const [donationCard, setDonationCard] = useState<File | null>(null);
  const [recipeCard, setRecipeCard] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const isMaster = Boolean(masterEmail && currentUser?.email === masterEmail);

  if (!isMaster) return null;

  const onSubmit = () => {
    if (!supabase || !donationCard || !recipeCard) {
      setMessage("Attach both PDF files before uploading.");
      return;
    }

    startTransition(async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        setMessage("Session expired. Please log in again.");
        return;
      }

      const formData = new FormData();
      formData.append("monthKey", monthKey);
      formData.append("donationCard", donationCard);
      formData.append("recipeCard", recipeCard);

      const response = await fetch("/api/master/upload-goodie-set", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const payload = (await response.json()) as { error?: string; dispatchedCount?: number };

      if (!response.ok) {
        setMessage(payload.error ?? "Upload failed.");
        return;
      }

      setMessage(
        `Monthly set uploaded. Dispatched to ${payload.dispatchedCount ?? 0} approved supporter(s).`,
      );
    });
  };

  return (
    <section className="sketch-card mt-6 p-5">
      <h3 className="font-serif text-2xl text-amber-900">Upload monthly goodie set</h3>
      <p className="mt-1 text-sm text-amber-900/80">
        Add donation card PDF and recipe card PDF. Approved supporters receive this set.
      </p>

      <label className="field-row mt-3">
        <span>Month (YYYY-MM)</span>
        <input
          value={monthKey}
          onChange={(event) => setMonthKey(event.target.value)}
          className="sketch-input"
          placeholder="2026-07"
        />
      </label>

      <label className="field-row mt-3">
        <span>Donation card PDF</span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(event) => setDonationCard(event.target.files?.[0] ?? null)}
          className="sketch-input file:mr-3 file:rounded-full file:border-0 file:bg-amber-200 file:px-3 file:py-1"
        />
      </label>

      <label className="field-row mt-3">
        <span>Recipe card PDF</span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(event) => setRecipeCard(event.target.files?.[0] ?? null)}
          className="sketch-input file:mr-3 file:rounded-full file:border-0 file:bg-amber-200 file:px-3 file:py-1"
        />
      </label>

      <button disabled={isPending} onClick={onSubmit} className="marker-tab mt-4 disabled:opacity-50">
        {isPending ? "Uploading set..." : "Upload monthly goodies"}
      </button>

      {message ? <p className="mt-3 text-sm text-amber-900">{message}</p> : null}
    </section>
  );
}
