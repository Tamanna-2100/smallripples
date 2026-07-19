"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { ProofSubmissionPanel } from "@/components/ProofSubmissionPanel";
import { UserGoodiesInbox } from "@/components/UserGoodiesInbox";
import { AdminApprovalPanel } from "@/components/AdminApprovalPanel";
import { MasterGoodieUploader } from "@/components/MasterGoodieUploader";
import { ngoDirectory } from "@/lib/mockNgos";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type { NGO } from "@/lib/types";

export function UploadProofPageClient() {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [selectedNgo, setSelectedNgo] = useState<NGO | null>(null);

  useEffect(() => {
    console.log("[UploadProofPage] Supabase client initialized:", Boolean(supabase));
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      console.log("[UploadProofPage] Load session user:", data.session?.user?.email ?? "none");
      setUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[UploadProofPage] Auth state change event:", event, "User:", session?.user?.email ?? "none");
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !user) {
      setRole(null);
      return;
    }

    const fetchRole = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (data) {
        setRole(data.role);
      } else {
        setRole("user");
      }
    };

    void fetchRole();
  }, [supabase, user]);

  const isMaster = role === "master";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-amber-900">
          {isMaster ? "Master Control Room" : "Upload donation proof"}
        </h1>
        <div className="flex gap-2">
          <Link href="/" className="pencil-pill">
            Home
          </Link>
          <Link href="/auth" className="pencil-pill">
            Log in / sign up
          </Link>
        </div>
      </header>

      {isMaster ? (
        <>
          <AdminApprovalPanel currentUser={user} isMaster={isMaster} />
          <MasterGoodieUploader currentUser={user} isMaster={isMaster} />
        </>
      ) : (
        <>
          <ProofSubmissionPanel
            selectedNgo={selectedNgo}
            currentUser={user}
            ngos={ngoDirectory}
            onNgoChanged={setSelectedNgo}
          />
          <UserGoodiesInbox currentUser={user} />
        </>
      )}
    </main>
  );
}
