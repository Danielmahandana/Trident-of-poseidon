"use client";

import React, { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function LabAuthControl({
  onUserChange,
}: {
  onUserChange?: (user: User | null) => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      onUserChange?.(u);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const u = session?.user ?? null;
        setUser(u);
        onUserChange?.(u);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [onUserChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setStatus(error.message);
      } else {
        setOpen(false);
        setPassword("");
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setStatus(error.message);
      } else {
        setStatus("Account created. Check email if confirmation is enabled.");
      }
    }
    setBusy(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (user) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-[#171717]/12 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#5E7361]" />
          <span className="text-[#171717]">
            Signed in as <strong>{user.email}</strong>
          </span>
          <span className="text-[#6E6D66]">· Upload access enabled</span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="text-[#6E6D66] hover:text-[#171717] uppercase tracking-wider cursor-pointer"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="py-3 border-y border-[#171717]/12">
      <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <span className="text-[#6E6D66]">
          Public read mode · Sign in as a lab researcher to upload datasets or
          models.
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[#5E7361] hover:underline uppercase tracking-wider cursor-pointer"
        >
          {open ? "Close sign in" : "Researcher sign in →"}
        </button>
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 pt-4 border-t border-[#171717]/10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-4">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="researcher@merseta.org.za"
              className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm text-[#171717] focus:outline-none focus:border-[#5E7361]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm text-[#171717] focus:outline-none focus:border-[#5E7361]"
            />
          </div>
          <div className="sm:col-span-4 flex items-center gap-4">
            <button
              type="submit"
              disabled={busy}
              className="font-mono text-xs uppercase tracking-wider text-[#171717] pb-1 border-b border-[#5E7361] hover:text-[#5E7361] cursor-pointer disabled:opacity-50"
            >
              {busy
                ? "Working..."
                : mode === "signin"
                ? "Sign in →"
                : "Create account →"}
            </button>
            <button
              type="button"
              onClick={() =>
                setMode((m) => (m === "signin" ? "signup" : "signin"))
              }
              className="font-mono text-[11px] text-[#6E6D66] hover:text-[#171717] cursor-pointer"
            >
              {mode === "signin" ? "Register" : "Have account?"}
            </button>
          </div>
          {status && (
            <p className="sm:col-span-12 font-mono text-xs text-[#5E7361]">
              {status}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
