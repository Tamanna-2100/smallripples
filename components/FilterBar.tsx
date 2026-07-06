"use client";

import { motion } from "framer-motion";
import type {
  Category,
  Country,
  DonationMethod,
  FilterState,
} from "@/lib/types";
import {
  ALL_CATEGORIES,
  ALL_COUNTRIES,
  ALL_DONATION_METHODS,
} from "@/lib/data";

// ─── Pill colours per group ───────────────────────────────────────────────────

const COUNTRY_COLOURS: Record<Country, string> = {
  USA: "bg-sky-300 border-sky-400 text-sky-900",
  Canada: "bg-red-300 border-red-400 text-red-900",
  UK: "bg-indigo-300 border-indigo-400 text-indigo-900",
  India: "bg-orange-300 border-orange-400 text-orange-900",
  Global: "bg-teal-300 border-teal-400 text-teal-900",
  Local: "bg-lime-300 border-lime-400 text-lime-900",
};

const DONATION_COLOURS: Record<DonationMethod, string> = {
  "Credit Card": "bg-violet-300 border-violet-400 text-violet-900",
  "Debit Card": "bg-purple-300 border-purple-400 text-purple-900",
  Venmo: "bg-blue-300 border-blue-400 text-blue-900",
  PayPal: "bg-amber-300 border-amber-400 text-amber-900",
  "Apple Pay": "bg-zinc-300 border-zinc-400 text-zinc-900",
  Zelle: "bg-fuchsia-300 border-fuchsia-400 text-fuchsia-900",
};

const CATEGORY_COLOURS: Record<Category, string> = {
  "Food Scarcity": "bg-yellow-300 border-yellow-400 text-yellow-900",
  "Zero Waste": "bg-green-300 border-green-400 text-green-900",
  "Corporate Pollution": "bg-rose-300 border-rose-400 text-rose-900",
  Inclusivity: "bg-pink-300 border-pink-400 text-pink-900",
};

// ─── Generic Pill ─────────────────────────────────────────────────────────────

interface PillProps {
  label: string;
  active: boolean;
  colours: string;
  onToggle: () => void;
}

function Pill({ label, active, colours, onToggle }: PillProps) {
  return (
    <motion.button
      onClick={onToggle}
      whileTap={{ scale: 0.92 }}
      whileHover={{ y: -2 }}
      animate={
        active
          ? { scale: [1, 1.08, 1], transition: { duration: 0.35 } }
          : { scale: 1 }
      }
      className={[
        "relative px-4 py-1.5 rounded-full border-2 text-sm font-semibold",
        "cursor-pointer select-none transition-all duration-200",
        "shadow-sm leading-snug",
        colours,
        active
          ? "shadow-md ring-2 ring-offset-1 ring-current opacity-100"
          : "opacity-60 hover:opacity-90",
      ].join(" ")}
      style={{
        borderRadius: "9999px 9800px 9999px 9700px / 9700px 9999px 9800px 9999px",
      }}
    >
      {active && (
        <span className="mr-1.5 inline-block" aria-hidden="true">
          ✓
        </span>
      )}
      {label}
    </motion.button>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="block text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">
      {children}
    </span>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  function toggleCountry(c: Country) {
    const next = filters.countries.includes(c)
      ? filters.countries.filter((x) => x !== c)
      : [...filters.countries, c];
    onChange({ ...filters, countries: next });
  }

  function toggleDonation(d: DonationMethod) {
    const next = filters.donationMethods.includes(d)
      ? filters.donationMethods.filter((x) => x !== d)
      : [...filters.donationMethods, d];
    onChange({ ...filters, donationMethods: next });
  }

  function toggleCategory(cat: Category) {
    const next = filters.categories.includes(cat)
      ? filters.categories.filter((x) => x !== cat)
      : [...filters.categories, cat];
    onChange({ ...filters, categories: next });
  }

  function clearAll() {
    onChange({ countries: [], donationMethods: [], categories: [] });
  }

  const hasActive =
    filters.countries.length > 0 ||
    filters.donationMethods.length > 0 ||
    filters.categories.length > 0;

  return (
    <motion.div
      layout
      className="rounded-3xl border-2 border-stone-300 bg-[#FFFDF8] p-5 shadow-sm"
      style={{
        borderRadius:
          "24px 22px 26px 20px / 20px 26px 22px 24px",
      }}
    >
      {/* Country */}
      <div className="mb-4">
        <SectionLabel>🌍 Country</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {ALL_COUNTRIES.map((c) => (
            <Pill
              key={c}
              label={c}
              active={filters.countries.includes(c)}
              colours={COUNTRY_COLOURS[c]}
              onToggle={() => toggleCountry(c)}
            />
          ))}
        </div>
      </div>

      {/* Donation Methods */}
      <div className="mb-4">
        <SectionLabel>💳 Donation Method</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {ALL_DONATION_METHODS.map((d) => (
            <Pill
              key={d}
              label={d}
              active={filters.donationMethods.includes(d)}
              colours={DONATION_COLOURS[d]}
              onToggle={() => toggleDonation(d)}
            />
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="mb-2">
        <SectionLabel>🏷️ Category</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => (
            <Pill
              key={cat}
              label={cat}
              active={filters.categories.includes(cat)}
              colours={CATEGORY_COLOURS[cat]}
              onToggle={() => toggleCategory(cat)}
            />
          ))}
        </div>
      </div>

      {/* Clear */}
      {hasActive && (
        <motion.button
          onClick={clearAll}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          className="mt-3 text-xs text-stone-400 underline hover:text-stone-600 transition-colors"
        >
          Clear all filters
        </motion.button>
      )}
    </motion.div>
  );
}
