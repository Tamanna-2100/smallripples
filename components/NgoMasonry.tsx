"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import type { NGO, NGOCategory, PaymentMethod } from "@/lib/types";
import { NGOLogoDoodle } from "@/components/doodles/NGOLogoDoodle";

interface NgoMasonryProps {
  ngos: NGO[];
  onCardClick?: (ngo: NGO) => void;
}

interface Filters {
  countries: string[];
  categories: NGOCategory[];
  payments: PaymentMethod[];
}

const initialFilters: Filters = {
  countries: [],
  categories: [],
  payments: [],
};

export function NgoMasonry({ ngos, onCardClick }: NgoMasonryProps) {
  const [filters, setFilters] = useState<Filters>(initialFilters);

  const options = useMemo(() => {
    const countries = [...new Set(ngos.map((ngo) => ngo.country))].sort((a, b) => a.localeCompare(b));
    const categories = [...new Set(ngos.flatMap((ngo) => ngo.categories))].sort((a, b) =>
      a.localeCompare(b),
    ) as NGOCategory[];
    const payments = [...new Set(ngos.flatMap((ngo) => ngo.paymentMethods))].sort((a, b) =>
      a.localeCompare(b),
    ) as PaymentMethod[];

    return { countries, categories, payments };
  }, [ngos]);

  const filteredNgos = useMemo(() => {
    return ngos.filter((ngo) => {
      if (filters.countries.length > 0 && !filters.countries.includes(ngo.country)) return false;

      if (
        filters.categories.length > 0 &&
        !filters.categories.some((category) => ngo.categories.includes(category))
      ) {
        return false;
      }

      if (
        filters.payments.length > 0 &&
        !filters.payments.some((payment) => ngo.paymentMethods.includes(payment))
      ) {
        return false;
      }

      return true;
    });
  }, [filters, ngos]);

  const toggleInList = <T extends string>(current: T[], value: T) => {
    if (current.includes(value)) {
      return current.filter((item) => item !== value);
    }

    return [...current, value];
  };

  return (
    <section>
      <div className="sketch-card mb-4 p-4">
        <h2 className="font-serif text-xl text-amber-900">Browse gentle causes</h2>
        <p className="mt-1 text-sm text-amber-900/80">
          Filter with dropdowns and select multiple choices in each category.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <details className="rounded-2xl border-2 border-amber-800/20 bg-[#fffdf9] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-amber-900">
              Countries{filters.countries.length > 0 ? ` (${filters.countries.length})` : ""}
            </summary>
            <div className="mt-2 max-h-44 space-y-1 overflow-auto pr-1">
              {options.countries.map((country) => (
                <label key={`country-${country}`} className="flex items-center gap-2 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    checked={filters.countries.includes(country)}
                    onChange={() =>
                      setFilters((prev) => ({
                        ...prev,
                        countries: toggleInList(prev.countries, country),
                      }))
                    }
                  />
                  <span>{country}</span>
                </label>
              ))}
            </div>
          </details>

          <details className="rounded-2xl border-2 border-amber-800/20 bg-[#fffdf9] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-amber-900">
              Type of non-profit{filters.categories.length > 0 ? ` (${filters.categories.length})` : ""}
            </summary>
            <div className="mt-2 max-h-44 space-y-1 overflow-auto pr-1">
              {options.categories.map((category) => (
                <label key={`category-${category}`} className="flex items-center gap-2 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(category)}
                    onChange={() =>
                      setFilters((prev) => ({
                        ...prev,
                        categories: toggleInList(prev.categories, category),
                      }))
                    }
                  />
                  <span>{category}</span>
                </label>
              ))}
            </div>
          </details>

          <details className="rounded-2xl border-2 border-amber-800/20 bg-[#fffdf9] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-amber-900">
              Payment types{filters.payments.length > 0 ? ` (${filters.payments.length})` : ""}
            </summary>
            <div className="mt-2 max-h-44 space-y-1 overflow-auto pr-1">
              {options.payments.map((payment) => (
                <label key={`payment-${payment}`} className="flex items-center gap-2 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    checked={filters.payments.includes(payment)}
                    onChange={() =>
                      setFilters((prev) => ({
                        ...prev,
                        payments: toggleInList(prev.payments, payment),
                      }))
                    }
                  />
                  <span>{payment}</span>
                </label>
              ))}
            </div>
          </details>
        </div>

        <button onClick={() => setFilters(initialFilters)} className="pencil-pill mt-3">
          Clear all filters
        </button>
      </div>

      <div className="columns-1 gap-6 sm:columns-2 md:columns-3 lg:columns-4">
        <AnimatePresence>
          {filteredNgos.map((ngo) => (
            <NgoCard key={ngo.id} ngo={ngo} onCardClick={onCardClick} />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}

interface NgoCardProps {
  ngo: NGO;
  onCardClick?: (ngo: NGO) => void;
}

function NgoCard({ ngo, onCardClick }: NgoCardProps) {
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 130, damping: 14 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 130, damping: 14 });

  const onMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    const card = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - card.left;
    const y = event.clientY - card.top;
    const yPct = (y / card.height) * 2 - 1;
    const xPct = (x / card.width) * 2 - 1;

    rotateX.set(-yPct * 4);
    rotateY.set(xPct * 5);
  };

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      whileHover={{ y: -5, scale: 1.01 }}
      onMouseMove={onMove}
      onMouseLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      onClick={() => {
        window.open(ngo.siteUrl, "_blank", "noopener,noreferrer");
        onCardClick?.(ngo);
      }}
      style={{ rotateX: smoothRotateX, rotateY: smoothRotateY, transformPerspective: 900 }}
      className="group sketch-card relative mb-6 block w-full break-inside-avoid overflow-hidden p-4 text-left"
      aria-label={`Open ${ngo.name}`}
    >
      <NGOLogoDoodle ngo={ngo} />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileHover={{ opacity: 1, y: 0 }}
        className="absolute inset-2 rounded-[24px] bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.75),rgba(255,255,255,0.15)),linear-gradient(120deg,rgba(255,244,224,0.92),rgba(255,231,212,0.9))] p-4 opacity-0 backdrop-blur-[1px]"
      >
        <p className="font-serif text-lg text-amber-900">{ngo.name}</p>
        <p className="mt-2 text-sm leading-6 text-amber-900/90">{ngo.focus}</p>
        <p className="mt-3 inline-block rounded-full bg-amber-100/80 px-3 py-1 text-xs text-amber-900">
          {ngo.country}
        </p>
      </motion.div>
    </motion.button>
  );
}
