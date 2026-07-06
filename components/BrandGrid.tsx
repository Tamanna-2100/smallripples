"use client";

import { AnimatePresence, motion, LayoutGroup } from "framer-motion";
import type { NGO } from "@/lib/types";

// ─── Single card ──────────────────────────────────────────────────────────────

interface CardProps {
  ngo: NGO;
  onSelect: (ngo: NGO) => void;
}

function NGOCard({ ngo, onSelect }: CardProps) {
  return (
    <motion.article
      layout
      layoutId={ngo.id}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      whileHover={{
        y: -8,
        rotate: 1,
        transition: { type: "spring", stiffness: 300, damping: 18 },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group relative cursor-pointer"
      onClick={() => onSelect(ngo)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect(ngo)}
      aria-label={`Open ${ngo.name} donation page`}
    >
      {/* Postcard border — slightly rough feel via non-uniform border-radius */}
      <div
        className="h-full bg-[#FFFDF8] border-2 border-stone-300 overflow-hidden shadow-md group-hover:shadow-xl transition-shadow duration-300"
        style={{
          borderRadius:
            "16px 14px 18px 12px / 12px 18px 14px 16px",
        }}
      >
        {/* Accent strip mimicking a washi-tape top edge */}
        <div
          className={`${ngo.accentColor} h-3 w-full`}
          style={{
            borderRadius: "0 0 40% 40% / 0 0 12px 12px",
          }}
        />

        <div className="p-5 flex flex-col gap-3">
          {/* Icon + postage stamp feel */}
          <div className="flex items-start justify-between">
            <span className="text-4xl leading-none">{ngo.icon}</span>
            <span
              className={`${ngo.accentColor} text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm border border-stone-300`}
            >
              {ngo.country}
            </span>
          </div>

          {/* Name + tagline */}
          <div>
            <h3 className="font-extrabold text-stone-800 text-base leading-snug">
              {ngo.name}
            </h3>
            <p className="text-stone-500 text-xs mt-1 leading-relaxed">
              {ngo.tagline}
            </p>
          </div>

          {/* Category chips */}
          <div className="flex flex-wrap gap-1 mt-auto">
            {ngo.categories.map((cat) => (
              <span
                key={cat}
                className="text-[10px] bg-stone-100 border border-stone-200 rounded-full px-2 py-0.5 text-stone-600"
              >
                {cat}
              </span>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            whileHover={{ scale: 1.04 }}
            className="mt-1 text-center text-xs font-bold text-stone-700 bg-amber-100 border-2 border-amber-300 py-1.5 rounded-full"
            style={{
              borderRadius:
                "9999px 9800px 9999px 9700px / 9700px 9999px 9800px 9999px",
            }}
          >
            Donate & earn goodies →
          </motion.div>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Grid ─────────────────────────────────────────────────────────────────────

interface BrandGridProps {
  ngos: NGO[];
  onSelect: (ngo: NGO) => void;
}

export default function BrandGrid({ ngos, onSelect }: BrandGridProps) {
  return (
    <LayoutGroup>
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {ngos.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center text-stone-400 py-16 text-base"
            >
              No organisations match your filters — try removing some! 🌱
            </motion.p>
          ) : (
            ngos.map((ngo) => (
              <NGOCard key={ngo.id} ngo={ngo} onSelect={onSelect} />
            ))
          )}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
