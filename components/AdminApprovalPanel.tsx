"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import type { User } from "@supabase/supabase-js";
import type { MasterProofQueueItem } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface AdminApprovalPanelProps {
  currentUser: User | null;
}

export function AdminApprovalPanel({ currentUser }: AdminApprovalPanelProps) {
  const masterEmail = process.env.NEXT_PUBLIC_MASTER_USER_EMAIL;
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [queue, setQueue] = useState<MasterProofQueueItem[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const isMaster = Boolean(masterEmail && currentUser?.email === masterEmail);

  useEffect(() => {
    const loadQueue = async () => {
      if (!supabase || !isMaster) return;

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        setMessage("Session expired. Please log in again.");
        return;
      }

      const response = await fetch("/api/master/pending-proofs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = (await response.json()) as {
        error?: string;
        queue?: MasterProofQueueItem[];
      };

      if (!response.ok) {
        setMessage(payload.error ?? "Could not load proof queue.");
        return;
      }

      setQueue(payload.queue ?? []);
    };

    void loadQueue();
  }, [supabase, isMaster]);

  const updateStatus = (submission: MasterProofQueueItem, status: "approved" | "rejected") => {
    if (!supabase || !currentUser) return;

    startTransition(async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        setMessage("Session expired. Please log in again.");
        return;
      }

      const response = await fetch("/api/master/review-proof", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ submissionId: submission.id, action: status }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setMessage(payload.error ?? "Could not review this proof.");
        return;
      }

      setQueue((prev) => prev.filter((item) => item.id !== submission.id));
      setMessage(
        status === "approved"
          ? "Proof approved. User is now eligible for a goodie bag dispatch."
          : "Proof rejected. User can upload a clearer file.",
      );
    });
  };

  if (!isMaster) {
    return null;
  }

  return (
    <section className="sketch-card mt-6 p-5">
      <h3 className="font-serif text-2xl text-amber-900">Master approval desk</h3>
      <p className="mt-1 text-sm text-amber-900/80">
        Only this account can approve proofs and unlock digital goodie bag dispatch.
      </p>

      <div className="mt-4 space-y-3">
        {queue.length === 0 ? (
          <p className="rounded-2xl bg-amber-100/70 px-3 py-2 text-sm text-amber-900">
            No pending proofs in the review queue.
          </p>
        ) : null}

        {queue.map((item) => (
          <article key={item.id} className="rounded-[20px] border-2 border-amber-800/20 bg-[#fffdf9] p-3">
            <p className="text-sm text-amber-900">File: {item.file_name}</p>
            {item.signedProofUrl ? (
              <a
                href={item.signedProofUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-sm text-amber-700 underline"
              >
                Open proof
              </a>
            ) : (
              <p className="mt-1 text-xs text-amber-700">No preview URL available.</p>
            )}
            <div className="mt-3 flex gap-2">
              <button
                disabled={isPending}
                onClick={() => updateStatus(item, "approved")}
                className="marker-tab !bg-[#dff1d9] !text-green-900"
              >
                Approve
              </button>
              <button
                disabled={isPending}
                onClick={() => updateStatus(item, "rejected")}
                className="marker-tab !bg-[#f7d9d9] !text-rose-900"
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>

      {message ? <p className="mt-3 text-sm text-amber-900">{message}</p> : null}
    </section>
  );
}
