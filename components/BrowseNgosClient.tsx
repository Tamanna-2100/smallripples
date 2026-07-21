"use client";

import Link from "next/link";
import { NgoMasonry } from "@/components/NgoMasonry";
import { ngoDirectory } from "@/lib/mockNgos";

export function BrowseNgosClient() {
  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-24 sm:px-6 lg:px-8">
      <header className="mb-6 rounded-[34px] border-2 border-amber-800/30 bg-[#fff8ef] p-6 shadow-[0_8px_0_0_rgba(132,88,40,0.08)]">
        <h1 className="mt-2 text-center font-serif text-4xl text-amber-900 sm:text-5xl">Heartfelt Nonprofits</h1>
        <p className="mx-auto mt-3 max-w-3xl text-center text-amber-900/85">
          Explore organizations, visit their official platforms to donate directly, and save your receipt to unlock digital goodie bags.
        </p>
      </header>

      <NgoMasonry ngos={ngoDirectory} />
    </main>
  );
}
