"use client";

import { useMemo, useState, useTransition } from "react";
import { motion } from "framer-motion";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";

interface AuthWizardProps {
  currentUser: User | null;
  onAuthChanged: (user: User | null) => void;
}

type AuthMode = "login" | "signup";

export function AuthWizard({ currentUser, onAuthChanged }: AuthWizardProps) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [mode, setMode] = useState<AuthMode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase) {
      setMessage("Add NEXT_PUBLIC_SUPABASE_ANON_KEY to enable authentication.");
      return;
    }

    startTransition(async () => {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { phone_number: phone },
          },
        });

        if (error) {
          setMessage(error.message);
          return;
        }

        setMessage(
          "Welcome! Please verify your email. Once verified, log in to start donating and uploading proof.",
        );
        onAuthChanged(data.user ?? null);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("You are logged in and ready to support an NGO.");
      onAuthChanged(data.user);
    });
  };

  const onSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onAuthChanged(null);
    setMessage("You are signed out.");
  };

  if (currentUser) {
    return (
      <section className="sketch-card p-5">
        <p className="font-serif text-xl text-amber-900">Welcome back, ripple-maker.</p>
        <p className="mt-2 text-sm text-amber-800/90">Signed in as {currentUser.email}</p>
        <motion.button
          whileTap={{ y: 2, scale: 0.97 }}
          whileHover={{ y: -1 }}
          onClick={onSignOut}
          className="marker-tab mt-4"
        >
          Sign out
        </motion.button>
      </section>
    );
  }

  return (
    <section className="sketch-card notebook-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-serif text-2xl text-amber-900">Join the Small Web Circle</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`pencil-pill ${mode === "signup" ? "pencil-pill-active" : ""}`}
          >
            Sign up
          </button>
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`pencil-pill ${mode === "login" ? "pencil-pill-active" : ""}`}
          >
            Log in
          </button>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <label className="field-row">
          <span>Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@kindmail.com"
            className="sketch-input"
          />
        </label>

        <label className="field-row">
          <span>Password</span>
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            className="sketch-input"
          />
        </label>

        <label className="field-row">
          <span>Phone Number</span>
          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Optional for updates"
            className="sketch-input"
          />
        </label>

        <motion.button
          type="submit"
          disabled={isPending || !isSupabaseConfigured()}
          whileTap={{ y: 3, scale: 0.94 }}
          whileHover={{ y: -2, scale: 1.01 }}
          transition={{ type: "spring", stiffness: 340, damping: 12 }}
          className="marker-tab mt-2 w-full disabled:opacity-55"
        >
          {isPending ? "Saving your page..." : mode === "signup" ? "Create account" : "Enter the diary"}
        </motion.button>
      </form>

      {message ? <p className="mt-3 text-sm text-amber-900">{message}</p> : null}
      {!isSupabaseConfigured() ? (
        <p className="mt-2 text-xs text-rose-700">
          Supabase key is missing. Add NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.
        </p>
      ) : null}
    </section>
  );
}
