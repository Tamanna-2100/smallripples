"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import FilterBar from "@/components/FilterBar";
import BrandGrid from "@/components/BrandGrid";
import UploadPortal from "@/components/UploadPortal";
import { NGOS } from "@/lib/data";
import type { FilterState, NGO } from "@/lib/types";

// ─── Default empty filter ─────────────────────────────────────────────────────

const EMPTY_FILTERS: FilterState = {
  countries: [],
  donationMethods: [],
  categories: [],
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);

  // Derived: filtered NGO list
  const visibleNGOs = useMemo(() => {
    return NGOS.filter((ngo) => {
      if (
        filters.countries.length > 0 &&
        !filters.countries.includes(ngo.country)
      )
        return false;

      if (filters.donationMethods.length > 0) {
        const hasMethod = filters.donationMethods.some((m) =>
          ngo.donationMethods.includes(m)
        );
        if (!hasMethod) return false;
      }

      if (filters.categories.length > 0) {
        const hasCat = filters.categories.some((c) =>
          ngo.categories.includes(c)
        );
        if (!hasCat) return false;
      }

      return true;
    });
  }, [filters]);

  // When a card is clicked: open the NGO site in a new tab, then show upload step
  function handleSelectNGO(ngo: NGO) {
    window.open(ngo.url, "_blank", "noopener,noreferrer");
    setSelectedNGO(ngo);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden px-6 pt-12 pb-8 text-center">
        {/* Decorative doodle circles */}
        <span
          className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 rounded-full bg-amber-100 opacity-60"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-8 -right-12 h-52 w-52 rounded-full bg-rose-100 opacity-50"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-4 right-24 h-16 w-16 rounded-full bg-lime-100 opacity-70"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          className="relative"
        >
          <p className="text-3xl mb-2">🌊</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-stone-800 leading-tight tracking-tight">
            Small Ripples
          </h1>
          <p className="mt-2 text-stone-500 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            Give a little — change a lot. Browse causes, donate directly, upload
            your proof, and earn a{" "}
            <span className="font-bold text-amber-600">digital goodie bag</span>
            . 🎁
          </p>

          {/* Hand-drawn underline doodle */}
          <svg
            className="mx-auto mt-3 w-40 opacity-50"
            height="8"
            viewBox="0 0 160 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2 5 C30 2 60 7 90 4 C120 1 140 6 158 3"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-20">
        <AnimatePresence mode="wait">
          {selectedNGO ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <UploadPortal
                ngo={selectedNGO}
                onBack={() => setSelectedNGO(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="directory"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-8"
            >
              {/* Step indicator */}
              <div className="flex items-center gap-3">
                <StepBadge n={1} active />
                <span className="text-sm text-stone-500 font-semibold">
                  Pick an organisation
                </span>
                <span className="text-stone-300 mx-1">→</span>
                <StepBadge n={2} active={false} />
                <span className="text-sm text-stone-400">Upload proof</span>
              </div>

              {/* Filter bar */}
              <FilterBar filters={filters} onChange={setFilters} />

              {/* Results count */}
              <p className="text-xs text-stone-400 font-semibold -mb-4">
                Showing{" "}
                <span className="text-stone-600">{visibleNGOs.length}</span> of{" "}
                {NGOS.length} organisations
              </p>

              {/* Brand grid */}
              <BrandGrid ngos={visibleNGOs} onSelect={handleSelectNGO} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-400">
        Made with 💛 for the Small Web · No tracking · No ads
      </footer>
    </div>
  );
}

// ─── Step Badge ───────────────────────────────────────────────────────────────

function StepBadge({ n, active }: { n: number; active: boolean }) {
  return (
    <span
      className={[
        "h-7 w-7 rounded-full flex items-center justify-center text-xs font-extrabold border-2",
        active
          ? "bg-amber-300 border-amber-500 text-amber-900"
          : "bg-stone-100 border-stone-300 text-stone-400",
      ].join(" ")}
    >
      {n}
    </span>
  );
}
