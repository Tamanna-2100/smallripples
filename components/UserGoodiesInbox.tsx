"use client";

import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { GoodieDelivery } from "@/lib/types";

interface UserGoodiesInboxProps {
  currentUser: User | null;
}

export function UserGoodiesInbox({ currentUser }: UserGoodiesInboxProps) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [deliveries, setDeliveries] = useState<GoodieDelivery[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadDeliveries = async () => {
      if (!supabase || !currentUser) return;

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) return;

      const response = await fetch("/api/user/goodies", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const payload = (await response.json()) as {
        error?: string;
        deliveries?: GoodieDelivery[];
      };

      if (!response.ok) {
        setMessage(payload.error ?? "Could not load goodies.");
        return;
      }

      setDeliveries(payload.deliveries ?? []);
    };

    void loadDeliveries();
  }, [supabase, currentUser]);

  if (!currentUser) {
    return null;
  }

  return (
    <section className="sketch-card mt-6 p-5">
      <h3 className="font-serif text-2xl text-amber-900">Your goodie inbox</h3>
      <p className="mt-1 text-sm text-amber-900/80">
        Monthly goodies appear here after your proof is approved by the master account.
      </p>

      <div className="mt-4 space-y-3">
        {deliveries.length === 0 ? (
          <p className="rounded-2xl bg-amber-100/70 px-3 py-2 text-sm text-amber-900">
            No goodies yet. Upload proof and wait for approval.
          </p>
        ) : null}

        {deliveries.map((delivery) => (
          <article key={delivery.id} className="rounded-[20px] border-2 border-amber-800/20 bg-[#fffdf9] p-3">
            <p className="text-sm text-amber-900">Month: {delivery.month_key.slice(0, 7)}</p>
            <p className="text-xs text-amber-900/80">Status: {delivery.status}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {delivery.donationCardUrl ? (
                <a
                  href={delivery.donationCardUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pencil-pill"
                >
                  Open donation card
                </a>
              ) : null}
              {delivery.recipeCardUrl ? (
                <a href={delivery.recipeCardUrl} target="_blank" rel="noreferrer" className="pencil-pill">
                  Open recipe card
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {message ? <p className="mt-3 text-sm text-amber-900">{message}</p> : null}
    </section>
  );
}
