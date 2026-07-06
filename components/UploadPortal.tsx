"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import type { NGO } from "@/lib/types";

// ─── Wiggling Envelope ────────────────────────────────────────────────────────

function WigglingEnvelope() {
  return (
    <div className="flex flex-col items-center gap-5">
      {/* Envelope doodle SVG */}
      <motion.div
        animate={{
          y: [0, -12, 0, -8, 0],
          rotate: [-3, 3, -2, 2, 0],
        }}
        transition={{
          duration: 2.4,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "loop",
        }}
        aria-hidden="true"
      >
        <svg
          width="120"
          height="90"
          viewBox="0 0 120 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          {/* Envelope body */}
          <path
            d="M8 18 C8 14 12 12 16 12 L104 12 C108 12 112 14 112 18 L112 72 C112 76 108 78 104 78 L16 78 C12 78 8 76 8 72 Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Envelope flap fold lines */}
          <path
            d="M8 20 L55 50 C57.5 51.5 62.5 51.5 65 50 L112 20"
            stroke="#D97706"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Left flap crease */}
          <path
            d="M8 20 L40 55"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {/* Right flap crease */}
          <path
            d="M112 20 L80 55"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {/* Heart seal */}
          <path
            d="M60 42 C60 42 53 36 53 31.5 C53 28.4 55.7 26 59 27.5 C60 28 60 28 61 27.5 C64.3 26 67 28.4 67 31.5 C67 36 60 42 60 42Z"
            fill="#FCA5A5"
            stroke="#EF4444"
            strokeWidth="1.5"
          />
          {/* Small star doodles */}
          <text x="18" y="68" fontSize="10" fill="#FCD34D">
            ✦
          </text>
          <text x="92" y="30" fontSize="8" fill="#86EFAC">
            ✧
          </text>
        </svg>
      </motion.div>

      {/* Pulsing speech bubble */}
      <motion.div
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="relative max-w-xs text-center bg-amber-50 border-2 border-amber-300 rounded-2xl px-5 py-3 shadow-sm text-sm text-amber-900 font-medium"
        style={{
          borderRadius: "18px 16px 20px 14px / 14px 20px 16px 18px",
        }}
      >
        {/* Speech bubble tail */}
        <span
          className="absolute -top-3 left-1/2 -translate-x-1/2 text-amber-300 text-lg leading-none"
          aria-hidden="true"
        >
          ▲
        </span>
        Your handmade digital goodies will reach your inbox soon! 🎁
      </motion.div>
    </div>
  );
}

// ─── Dropzone ─────────────────────────────────────────────────────────────────

interface DropzoneProps {
  onFileSelected: (file: File) => void;
}

function Dropzone({ onFileSelected }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <motion.div
      animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={[
        "relative border-[3px] border-dashed rounded-3xl p-10 text-center cursor-pointer",
        "transition-colors duration-200",
        isDragging
          ? "border-amber-400 bg-amber-50"
          : "border-stone-300 bg-[#FFFDF8] hover:border-amber-300 hover:bg-amber-50/40",
      ].join(" ")}
      style={{
        borderRadius: "24px 22px 26px 20px / 20px 26px 22px 24px",
      }}
    >
      <label htmlFor="proof-upload" className="cursor-pointer">
        <div className="flex flex-col items-center gap-3">
          <span className="text-5xl">📎</span>
          <p className="font-bold text-stone-700 text-base">
            Drop your proof here
          </p>
          <p className="text-stone-400 text-sm">
            Screenshot or volunteering sheet (JPG, PNG, PDF)
          </p>
          <motion.span
            whileHover={{ scale: 1.05 }}
            className="mt-2 inline-block px-5 py-2 bg-amber-200 border-2 border-amber-400 text-amber-900 text-sm font-bold rounded-full shadow-sm"
            style={{
              borderRadius:
                "9999px 9800px 9999px 9700px / 9700px 9999px 9800px 9999px",
            }}
          >
            Browse files
          </motion.span>
        </div>
        <input
          id="proof-upload"
          type="file"
          accept="image/*,.pdf"
          className="sr-only"
          onChange={handleChange}
        />
      </label>
    </motion.div>
  );
}

// ─── Upload Portal ────────────────────────────────────────────────────────────

interface UploadPortalProps {
  ngo: NGO;
  onBack: () => void;
}

export default function UploadPortal({ ngo, onBack }: UploadPortalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  function handleFileSelected(file: File) {
    setFileName(file.name);
    // Simulate async submission — in production, POST to /api/upload
    setTimeout(() => setSubmitted(true), 800);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
      className="max-w-xl mx-auto"
    >
      {/* Back */}
      <button
        onClick={onBack}
        className="mb-5 flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 transition-colors"
      >
        ← Back to directory
      </button>

      {/* Header */}
      <div
        className="mb-6 bg-[#FFFDF8] border-2 border-stone-300 p-5 shadow-sm"
        style={{ borderRadius: "20px 18px 22px 16px / 16px 22px 18px 20px" }}
      >
        <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-1">
          Step 2 of 2
        </p>
        <h2 className="text-2xl font-extrabold text-stone-800 leading-snug">
          Great choice! 🎉
        </h2>
        <p className="text-stone-500 text-sm mt-1">
          You clicked through to{" "}
          <strong className="text-stone-700">{ngo.name}</strong>. Once you&apos;ve
          donated or volunteered, upload your proof below to unlock your digital
          goodie bag.
        </p>
      </div>

      {/* Content area */}
      {!submitted ? (
        <>
          {fileName && !submitted && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-3 text-sm text-stone-500 text-center"
            >
              Processing <em>{fileName}</em>…
            </motion.p>
          )}
          <Dropzone onFileSelected={handleFileSelected} />
        </>
      ) : (
        <WigglingEnvelope />
      )}
    </motion.section>
  );
}
