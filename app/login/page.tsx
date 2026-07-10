"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────

type AuthMode = "sign-in" | "sign-up";

// ─── Input field ──────────────────────────────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete?: string;
  error?: string;
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold text-stone-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={[
          "w-full px-4 py-3 text-sm text-stone-800 placeholder-stone-400",
          "bg-[#FFFDF8] border-2 rounded-2xl",
          "outline-none focus:ring-2 focus:ring-amber-200 transition-colors duration-200",
          error
            ? "border-rose-400 focus:border-rose-400"
            : "border-stone-300 focus:border-amber-400",
        ].join(" ")}
        style={{
          borderRadius: "14px 12px 16px 10px / 10px 16px 12px 14px",
        }}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);

  function clearFieldError(field: "email" | "password") {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(): boolean {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    if (!supabase) {
      setMessage({
        text: "Authentication is not configured. Please add Supabase environment variables.",
        error: true,
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage({ text: error.message, error: true });
      } else {
        router.push("/");
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage({ text: error.message, error: true });
      } else {
        setMessage({
          text: "Check your inbox for a confirmation email ✉️",
          error: false,
        });
      }
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-4">
      {/* Decorative background blobs */}
      <span
        className="pointer-events-none fixed -top-16 -left-16 h-64 w-64 rounded-full bg-amber-100 opacity-50"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none fixed -bottom-20 -right-20 h-72 w-72 rounded-full bg-rose-100 opacity-40"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none fixed top-10 right-24 h-20 w-20 rounded-full bg-lime-100 opacity-60"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 22 }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div
          className="bg-[#FFFDF8] border-2 border-stone-300 shadow-md px-8 py-10"
          style={{
            borderRadius: "24px 22px 26px 20px / 20px 26px 22px 24px",
          }}
        >
          {/* Logo / heading */}
          <div className="text-center mb-8">
            <p className="text-4xl mb-2">🌊</p>
            <h1 className="text-2xl font-extrabold text-stone-800">
              Small Ripples
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              {mode === "sign-in"
                ? "Welcome back — sign in to your account"
                : "Create an account to start giving"}
            </p>

            {/* Hand-drawn underline */}
            <svg
              className="mx-auto mt-2 w-28 opacity-40"
              height="6"
              viewBox="0 0 112 6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 4 C20 1.5 45 5 70 3 C90 1 100 4.5 110 2"
                stroke="#D97706"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Mode toggle pills */}
          <div className="flex gap-2 mb-7">
            {(["sign-in", "sign-up"] as const).map((m) => (
              <motion.button
                key={m}
                onClick={() => {
                  setMode(m);
                  setMessage(null);
                  setFieldErrors({});
                }}
                whileTap={{ scale: 0.94 }}
                className={[
                  "flex-1 py-2 text-sm font-bold rounded-full border-2 transition-all duration-200",
                  mode === m
                    ? "bg-amber-300 border-amber-500 text-amber-900 shadow-sm ring-2 ring-amber-300 ring-offset-1"
                    : "bg-stone-100 border-stone-300 text-stone-500 hover:bg-stone-200",
                ].join(" ")}
                style={{
                  borderRadius:
                    "9999px 9800px 9999px 9700px / 9700px 9999px 9800px 9999px",
                }}
              >
                {m === "sign-in" ? "Sign in" : "Sign up"}
              </motion.button>
            ))}
          </div>

          {/* Form — custom JS validation, no browser noValidate needed */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(v) => {
                setEmail(v);
                if (fieldErrors.email) clearFieldError("email");
              }}
              placeholder="you@example.com"
              autoComplete={mode === "sign-in" ? "username" : "email"}
              error={fieldErrors.email}
            />
            <Field
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(v) => {
                setPassword(v);
                if (fieldErrors.password) clearFieldError("password");
              }}
              placeholder="••••••••"
              autoComplete={
                mode === "sign-in" ? "current-password" : "new-password"
              }
              error={fieldErrors.password}
            />

            {/* Feedback message */}
            {message && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className={[
                  "text-sm px-4 py-2 rounded-xl border",
                  message.error
                    ? "bg-rose-50 border-rose-300 text-rose-700"
                    : "bg-green-50 border-green-300 text-green-700",
                ].join(" ")}
              >
                {message.text}
              </motion.p>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={loading ? {} : { scale: 1.03 }}
              whileTap={loading ? {} : { scale: 0.97 }}
              className={[
                "mt-1 w-full py-3 text-sm font-extrabold rounded-full border-2",
                "bg-amber-300 border-amber-500 text-amber-900",
                "shadow-sm hover:shadow-md transition-all duration-200",
                loading ? "opacity-60 cursor-not-allowed" : "",
              ].join(" ")}
              style={{
                borderRadius:
                  "9999px 9800px 9999px 9700px / 9700px 9999px 9800px 9999px",
              }}
            >
              {loading
                ? "Just a moment…"
                : mode === "sign-in"
                  ? "Sign in →"
                  : "Create account →"}
            </motion.button>
          </form>

          {/* Back link */}
          <p className="mt-6 text-center text-xs text-stone-400">
            ←{" "}
            <Link
              href="/"
              className="underline hover:text-stone-600 transition-colors"
            >
              Back to Small Ripples directory
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
