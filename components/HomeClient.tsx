"use client";

import Link from "next/link";
import { NgoMasonry } from "@/components/NgoMasonry";
import { ngoDirectory } from "@/lib/mockNgos";

export function HomeClient() {
  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 rounded-[34px] border-2 border-amber-800/30 bg-[#fff8ef] p-6 shadow-[0_8px_0_0_rgba(132,88,40,0.08)]">
        <div className="flex items-center justify-end">
          <Link href="/privacy" className="pencil-pill">
            Privacy diary
          </Link>
        </div>

        <h1 className="mt-2 text-center font-serif text-4xl text-amber-900 sm:text-5xl">Small Ripples</h1>
        <p className="mx-auto mt-3 max-w-3xl text-center text-amber-900/85">
          Browse heartfelt nonprofits, donate directly on each official NGO site, then return to upload proof for review. Your digital goodie bag unlocks only after master-account approval.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link href="/auth" className="marker-tab">
            Log in or sign up
          </Link>
          <Link href="/upload-proof" className="marker-tab">
            Upload donation proof
          </Link>
        </div>
      </header>

      <NgoMasonry ngos={ngoDirectory} />
    </main>
  );
}
