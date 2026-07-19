"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import type { User } from "@supabase/supabase-js";
import type { MasterProofQueueItem } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { motion, AnimatePresence } from "framer-motion";

interface AdminApprovalPanelProps {
  currentUser: User | null;
}

interface ToggleSwitchProps {
  isOn: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

function ToggleSwitch({ isOn, onChange, disabled }: ToggleSwitchProps) {
  return (
    <div
      onClick={() => {
        if (!disabled) onChange(!isOn);
      }}
      className={`relative flex h-6 w-12 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-300 ${
        isOn ? "bg-green-600" : "bg-gray-300"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${
        isOn ? "justify-end" : "justify-start"
      }`}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 700, damping: 35 }}
        className="h-5 w-5 rounded-full bg-white shadow-md"
      />
    </div>
  );
}

export function AdminApprovalPanel({ currentUser }: AdminApprovalPanelProps) {
  const masterEmail = process.env.NEXT_PUBLIC_MASTER_USER_EMAIL;
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [queue, setQueue] = useState<MasterProofQueueItem[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  // Active modal proof
  const [activeProofUrl, setActiveProofUrl] = useState<string | null>(null);
  const [activeProofName, setActiveProofName] = useState<string>("");

  // Tracks which submission IDs are toggled on (approved)
  const [toggledStates, setToggledStates] = useState<Record<string, boolean>>({});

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
        // Revert toggle state on failure
        setToggledStates((prev) => ({ ...prev, [submission.id]: false }));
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

  const handleToggleChange = (item: MasterProofQueueItem, nextVal: boolean) => {
    // Set to local state first
    setToggledStates((prev) => ({ ...prev, [item.id]: nextVal }));

    if (nextVal) {
      updateStatus(item, "approved");
    } else {
      updateStatus(item, "rejected");
    }
  };

  if (!isMaster) {
    return null;
  }

  return (
    <section className="sketch-card mt-6 p-5">
      <h3 className="font-serif text-2xl text-amber-900">Master approval desk</h3>
      <p className="mt-1 text-sm text-amber-900/80">
        Review submitted donation proofs. Toggle the switch to approve a user's eligibility.
      </p>

      {/* Table view */}
      <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-amber-800/10 bg-[#fffdfa]/50">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm text-amber-900">
          <thead>
            <tr className="border-b-2 border-amber-800/20 bg-amber-100/50 font-serif text-base text-amber-950">
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">User Email</th>
              <th className="px-4 py-3">Proof Media</th>
              <th className="px-4 py-3 text-center">Status / Approval</th>
            </tr>
          </thead>
          <tbody>
            {queue.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-amber-800/70">
                  No pending proofs in the review queue.
                </td>
              </tr>
            ) : (
              queue.map((item) => {
                const isToggled = toggledStates[item.id] ?? false;
                return (
                  <tr
                    key={item.id}
                    className="border-b border-amber-800/10 hover:bg-amber-100/10 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs" title={item.user_id}>
                      {item.user_id.slice(0, 8)}...
                    </td>
                    <td className="px-4 py-3 text-amber-900">{item.user_email ?? "Unknown"}</td>
                    <td className="px-4 py-3">
                      {item.signedProofUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveProofUrl(item.signedProofUrl);
                            setActiveProofName(item.file_name);
                          }}
                          className="pencil-pill"
                        >
                          View proof
                        </button>
                      ) : (
                        <span className="text-xs text-amber-700/60">No file</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-3">
                        <ToggleSwitch
                          isOn={isToggled}
                          disabled={isPending}
                          onChange={(val) => handleToggleChange(item, val)}
                        />
                        <span className="text-xs font-semibold text-amber-800">
                          {isToggled ? "Approved" : "Pending"}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {message ? <p className="mt-4 text-sm font-semibold text-amber-900">{message}</p> : null}

      {/* Modal Backdrop & Popup */}
      <AnimatePresence>
        {activeProofUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative flex max-h-[85vh] w-full max-w-3xl flex-col rounded-[32px] border-4 border-amber-800 bg-[#fffdf9] p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveProofUrl(null)}
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-800 bg-amber-100 hover:bg-amber-200 transition text-amber-950 font-bold"
              >
                ✕
              </button>
              <h4 className="font-serif text-xl text-amber-950 mb-4 pr-10">
                Proof File: {activeProofName}
              </h4>
              <div className="flex-1 overflow-auto rounded-2xl border border-amber-800/20 bg-white p-2">
                {activeProofName.toLowerCase().endsWith(".pdf") ? (
                  <iframe
                    src={activeProofUrl}
                    className="h-[55vh] w-full rounded-xl"
                    title="PDF proof preview"
                  />
                ) : (
                  <img
                    src={activeProofUrl}
                    alt="Proof preview"
                    className="mx-auto max-h-[55vh] w-auto rounded-xl object-contain"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
