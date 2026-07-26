"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Avoid hydration mismatch by checking localStorage only after mounting
    const consent = localStorage.getItem("cozydeeds-cookie-consent");
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleConsent = (choice: "accepted" | "declined") => {
    localStorage.setItem("cozydeeds-cookie-consent", choice);
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-6 right-6 z-50 w-[calc(100vw-2rem)] max-w-sm p-5 rounded-[24px] border-3 border-amber-800 bg-[#fffdf9] shadow-2xl md:right-8 md:bottom-8"
        >
          {/* Decorative notebook lines texture */}
          <div className="absolute inset-0 rounded-[20px] opacity-5 bg-[radial-gradient(#8a6a43_1px,transparent_1px)] [background-size:6px_6px] pointer-events-none" />
          
          <h4 className="font-serif text-xl text-amber-950 mb-2 border-b-2 border-dashed border-amber-800/15 pb-1">
            Cozy Cookie Notice 🍪
          </h4>
          
          <p className="text-xs text-amber-900/80 mb-4 leading-relaxed">
            We use essential local data to keep you logged in safely. With your permission, we would also love to use a tiny bit of anonymous analytics to see how our diary is growing. Read our{" "}
            <Link
              href="/privacy"
              className="text-amber-950 underline hover:text-amber-800 font-medium"
            >
              Privacy Diary
            </Link>{" "}
            to learn more.
          </p>
          
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => handleConsent("declined")}
              className="px-3 py-1.5 rounded-full border border-amber-800/40 text-[10px] text-amber-900/80 hover:bg-amber-50 hover:text-amber-950 transition font-medium cursor-pointer"
            >
              Necessary Only
            </button>
            <button
              onClick={() => handleConsent("accepted")}
              className="px-4 py-1.5 rounded-full border-2 border-amber-800/70 bg-[#ffe9c8] text-xs text-amber-950 hover:bg-[#fddca8] hover:scale-[1.02] active:scale-[0.98] transition font-bold cursor-pointer shadow-[2px_2px_0_0_rgba(138,106,67,0.15)]"
            >
              Accept All
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
