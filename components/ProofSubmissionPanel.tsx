"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { motion } from "framer-motion";
import type { User } from "@supabase/supabase-js";
import type { NGO, ProofSubmission } from "@/lib/types";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

interface ProofSubmissionPanelProps {
  selectedNgo: NGO | null;
  currentUser: User | null;
  ngos?: NGO[];
  onNgoChanged?: (ngo: NGO | null) => void;
}

export function ProofSubmissionPanel({
  selectedNgo,
  currentUser,
  ngos,
  onNgoChanged,
}: ProofSubmissionPanelProps) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [mySubmissions, setMySubmissions] = useState<ProofSubmission[]>([]);

  useEffect(() => {
    const loadSubmissions = async () => {
      if (!supabase || !currentUser) return;

      const { data } = await supabase
        .from("proof_submissions")
        .select(
          "id,user_id,ngo_id,proof_url,storage_path,file_name,status,created_at,approved_at,reviewer_user_id,proof_deleted",
        )
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false })
        .limit(4);

      if (data) {
        setMySubmissions(data as ProofSubmission[]);
      }
    };

    void loadSubmissions();
  }, [supabase, currentUser]);

  const approvedCount = mySubmissions.filter((item) => item.status === "approved").length;

  const submitProof = () => {
    if (!supabase || !currentUser || !selectedNgo || !selectedFile) {
      setMessage("Pick an NGO and upload an image or PDF first.");
      return;
    }

    startTransition(async () => {
      const safeName = selectedFile.name.replace(/\s+/g, "-").toLowerCase();
      const objectPath = `${currentUser.id}/${Date.now()}-${safeName}`;

      const storageResult = await supabase.storage
        .from("proofs")
        .upload(objectPath, selectedFile, { upsert: false });

      if (storageResult.error) {
        setMessage(storageResult.error.message);
        return;
      }

      const { error } = await supabase.from("proof_submissions").insert({
        user_id: currentUser.id,
        ngo_id: selectedNgo.id,
        proof_url: null,
        storage_path: objectPath,
        file_name: selectedFile.name,
        status: "pending_approval",
        proof_deleted: false,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage(
        "Proof received. It is now waiting for master-user approval before your goodie bag is released.",
      );

      setMySubmissions((prev) => [
        {
          id: `${Date.now()}`,
          user_id: currentUser.id,
          ngo_id: selectedNgo.id,
          proof_url: null,
          storage_path: objectPath,
          file_name: selectedFile.name,
          status: "pending_approval",
          created_at: new Date().toISOString(),
          approved_at: null,
          reviewer_user_id: null,
          proof_deleted: false,
        },
        ...prev,
      ]);
    });
  };

  return (
    <section className="sketch-card notebook-panel sticky top-6 p-5">
      <h3 className="font-serif text-2xl text-amber-900">Proof submission corner</h3>
      <p className="mt-1 text-sm text-amber-900/80">
        After donating on an NGO site, upload your screenshot or volunteering sheet.
      </p>

      {ngos && onNgoChanged ? (
        <label className="field-row mt-3">
          <span>Select NGO</span>
          <select
            value={selectedNgo?.id ?? ""}
            onChange={(event) => {
              const selected = ngos.find((ngo) => ngo.id === event.target.value) ?? null;
              onNgoChanged(selected);
            }}
            className="sketch-input"
          >
            <option value="">Choose one NGO</option>
            {ngos.map((ngo) => (
              <option key={ngo.id} value={ngo.id}>
                {ngo.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {selectedNgo ? (
        <p className="mt-2 rounded-2xl bg-amber-100/60 px-3 py-2 text-sm text-amber-900">
          Current NGO: {selectedNgo.name}
        </p>
      ) : (
        <p className="mt-2 rounded-2xl bg-orange-100/70 px-3 py-2 text-sm text-amber-900">
          Click an NGO card first to unlock this form.
        </p>
      )}

      {!currentUser ? (
        <p className="mt-3 text-sm text-rose-700">Log in first so your proof can be tracked securely.</p>
      ) : null}

      {selectedFile ? (
        <div className="mt-4 rounded-[26px] border-2 border-amber-500/40 bg-[#fff8ef] p-4">
          <EnvelopeWiggle />
          <p className="mt-3 text-sm text-amber-900">Selected file: {selectedFile.name}</p>
        </div>
      ) : (
        <label className="mt-4 block cursor-pointer rounded-[30px] border-2 border-dashed border-amber-800/45 bg-[#fffdf9] p-5 text-center transition hover:bg-[#fff7ec]">
          <span className="font-serif text-lg text-amber-900">Drop your proof here</span>
          <p className="mt-1 text-sm text-amber-900/75">Upload image or PDF</p>
          <input
            type="file"
            accept="image/*,.pdf"
            className="sr-only"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
          />
        </label>
      )}

      <button
        onClick={submitProof}
        disabled={!currentUser || !selectedNgo || !selectedFile || isPending || !isSupabaseConfigured()}
        className="marker-tab mt-4 w-full disabled:opacity-50"
      >
        {isPending ? "Sending for review..." : "Submit proof for master approval"}
      </button>

      {message ? <p className="mt-3 text-sm text-amber-900">{message}</p> : null}

      {approvedCount > 0 ? (
        <p className="mt-3 rounded-2xl bg-lime-100/70 px-3 py-2 text-sm text-lime-900">
          {approvedCount} approved proof(s). Your digital goodie bag dispatch is unlocked.
        </p>
      ) : (
        <p className="mt-3 text-xs text-amber-900/75">
          Goodie bags are sent only after the master account approves your uploaded proof.
        </p>
      )}
    </section>
  );
}

function EnvelopeWiggle() {
  return (
    <div className="flex flex-col items-center">
      <motion.svg
        viewBox="0 0 180 130"
        className="h-28 w-40"
        animate={{
          y: [0, -7, 0],
          rotate: [0, -4, 4, -2, 2, 0],
        }}
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <rect x="22" y="32" width="136" height="84" rx="16" fill="#F8DAB8" stroke="#A56D3A" strokeWidth="4" />
        <path d="M22 45 L90 86 L158 45" fill="none" stroke="#A56D3A" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 108 L75 72" fill="none" stroke="#A56D3A" strokeWidth="3" />
        <path d="M150 108 L105 72" fill="none" stroke="#A56D3A" strokeWidth="3" />
      </motion.svg>

      <motion.p
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-full bg-[#FEEACD] px-4 py-2 text-center text-sm text-amber-900"
      >
        Your handmade digital goodies will reach your inbox soon!
      </motion.p>
    </div>
  );
}
