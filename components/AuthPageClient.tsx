"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { AuthWizard } from "@/components/AuthWizard";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

export function AuthPageClient() {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    console.log("[AuthPage] Supabase configuration check:", isSupabaseConfigured());
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      console.log("[AuthPage] Load session user:", data.session?.user?.email ?? "none");
      setUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[AuthPage] Auth state change event:", event, "User:", session?.user?.email ?? "none");
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-amber-900">Account access</h1>
        <div className="flex gap-2">
          <Link href="/" className="pencil-pill">
            Home
          </Link>
          <Link href="/upload-proof" className="pencil-pill">
            Upload proof
          </Link>
        </div>
      </header>

      <AuthWizard currentUser={user} onAuthChanged={setUser} />
    </main>
  );
}
