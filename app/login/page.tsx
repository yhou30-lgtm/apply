"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/lib/store";
import { Button, Field, Input } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const { reload } = useStore();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!supabase) {
    return (
      <div className="mx-auto max-w-sm px-5 py-20 text-[13px] text-muted">
        Accounts are off. APPLY is running in local mode, so there is nothing to sign in to.{" "}
        <button className="text-accent underline" onClick={() => router.replace("/overview")}>Open the app</button>
      </div>
    );
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    const res = mode === "in"
      ? await supabase!.auth.signInWithPassword({ email, password })
      : await supabase!.auth.signUp({ email, password });
    setBusy(false);
    if (res.error) { setMsg(res.error.message); return; }
    if (mode === "up" && !res.data.session) { setMsg("Check your email to confirm your account, then sign in."); return; }
    reload();
    router.replace("/overview");
  };
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <div className="mb-6 flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink text-[12px] font-semibold text-white">A</span><span className="text-[14px] font-semibold">APPLY</span></div>
      <form onSubmit={submit} className="space-y-3 rounded-lg border border-line bg-surface p-5 shadow-card">
        <h1 className="text-lg font-semibold tracking-tight">{mode === "in" ? "Sign in" : "Create account"}</h1>
        <Field label="Email"><Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><Input type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {msg && <p role="alert" className="text-[12px] text-danger">{msg}</p>}
        <Button type="submit" variant="primary" className="w-full" disabled={busy}>{mode === "in" ? "Sign in" : "Create account"}</Button>
        <button type="button" className="w-full text-center text-[12px] text-muted hover:text-ink" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}
