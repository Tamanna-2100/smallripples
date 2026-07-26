"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export function Footer() {
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <>
      <footer className="w-full mt-auto py-8 border-t border-amber-800/10 bg-[#FAF8F5]">
        <div className="mx-auto max-w-[1400px] px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-amber-800/60 font-medium">
          <p className="font-serif">© 2026 Cozy Deeds. Drawn with love.</p>
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsContactOpen(true)}
              className="hover:text-amber-950 transition-colors cursor-pointer border-b border-dashed border-amber-800/30 hover:border-amber-950"
            >
              Contact Us
            </button>
            <Link
              href="/terms"
              className="hover:text-amber-950 transition-colors border-b border-dashed border-amber-800/30 hover:border-amber-950"
            >
              Terms of Use
            </Link>
            <Link
              href="/privacy"
              className="hover:text-amber-950 transition-colors border-b border-dashed border-amber-800/30 hover:border-amber-950"
            >
              Privacy Diary
            </Link>
          </div>
        </div>
      </footer>

      {/* Cozy Pencil Sketch Style Dialog Modal for Contact */}
      <AnimatePresence>
        {isContactOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, rotate: -1 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.96, rotate: 1 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="relative w-full max-w-md p-6 rounded-[28px] border-4 border-amber-800/80 bg-[#fffdf9] shadow-2xl"
            >
              <button
                onClick={() => setIsContactOpen(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-800 bg-amber-100 hover:bg-amber-200 transition text-amber-950 font-bold text-xs"
              >
                ✕
              </button>
              
              <h3 className="font-serif text-2xl text-amber-950 mb-3 border-b-2 border-amber-800/10 pb-2">
                Write in our diary
              </h3>
              
              <p className="text-sm text-amber-900/80 mb-4 leading-relaxed">
                Have a question, feedback, or a story to share? Reach out to us at:
              </p>
              
              <div className="space-y-3 rounded-2xl bg-amber-50/50 p-4 border border-amber-800/15">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-800/70 block">
                    General Inquiries
                  </span>
                  <a href="mailto:hello@cozydeeds.org" className="text-base text-amber-900 hover:underline">
                    hello@cozydeeds.org
                  </a>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-800/70 block">
                    Support & Verification
                  </span>
                  <a href="mailto:support@cozydeeds.org" className="text-base text-amber-900 hover:underline">
                    support@cozydeeds.org
                  </a>
                </div>
              </div>
              
              <div className="mt-5 text-center">
                <button
                  onClick={() => setIsContactOpen(false)}
                  className="pencil-pill"
                >
                  Close Letter
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
