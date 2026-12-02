"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { Button, Field, Input } from "./ui";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <Link href="/" className="mb-6 flex items-center gap-2">
        <LogoMark size={24} />
        <span className="text-[14px] font-semibold">APPLY</span>
      </Link>
      {children}
    </div>
  );
}
const card = "space-y-3 rounded-lg border border-line bg-surface p-5 shadow-card";

/** Step 1: ask for a reset link by email. */
export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!supabaseConfigured || !supabase) {
    return <Shell><div className={card}><p className="text-[13px] text-muted">Accounts are not turned on for this copy of APPLY, so there is no password to reset.</p></div></Shell>;
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    try {
      const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
      const { error } = await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}${base}/reset/` });
      if (error) setMsg(error.message); else setSent(true);
    } catch (x) {
      setMsg(`Could not reach the account service: ${(x as Error).message}`);
    } finally { setBusy(false); }
  };
  return (
    <Shell>
      {sent ? (
        <div className={card} role="status">
          <h1 className="text-lg font-semibold tracking-tight">Check your email</h1>
          <p className="text-[13px] text-muted">If an account exists for <span className="text-ink">{email.trim()}</span>, a link to choose a new password is on its way. It can take a few minutes. Check your spam folder too.</p>
          <Link href="/login" className="inline-block text-[13px] text-accent underline">Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className={card}>
          <h1 className="text-lg font-semibold tracking-tight">Forgot your password?</h1>
          <p className="text-[12px] text-muted">Enter your account email and we will send a link to choose a new password.</p>
          <Field label="Email"><Input type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          {msg && <p role="alert" className="text-[12px] text-danger">{msg}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Please wait" : "Send reset link"}</Button>
          <p className="text-center text-[12px] text-muted"><Link className="text-accent underline" href="/login">Back to sign in</Link></p>
        </form>
      )}
    </Shell>
  );
}

/** Step 2: the page the email link opens. Supabase signs the person in briefly so they can set a new password. */
export function ResetForm() {
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setState("invalid"); return; }
    let settled = false;
    const ok = () => { settled = true; setState((s) => (s === "done" ? s : "ready")); };
    const { data: sub } = supabase.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") ok(); });
    // The link's token is exchanged for a session right after the page loads.
    const t = setTimeout(() => {
      if (settled) return;
      supabase!.auth.getSession().then(({ data }) => (data.session ? ok() : setState("invalid")), () => setState("invalid"));
    }, 1500);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  if (!supabaseConfigured || !supabase) {
    return <Shell><div className={card}><p className="text-[13px] text-muted">Accounts are not turned on for this copy of APPLY.</p></div></Shell>;
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) { setMsg("Use at least 6 characters."); return; }
    if (pw !== pw2) { setMsg("The two passwords do not match."); return; }
    setBusy(true); setMsg("");
    try {
      const { error } = await supabase!.auth.updateUser({ password: pw });
      if (error) setMsg(error.message); else setState("done");
    } catch (x) {
      setMsg(`Could not reach the account service: ${(x as Error).message}`);
    } finally { setBusy(false); }
  };

  return (
    <Shell>
      {state === "checking" && <div className={card} role="status"><p className="text-[13px] text-muted">Checking your link</p></div>}
      {state === "invalid" && (
        <div className={card} role="alert">
          <h1 className="text-lg font-semibold tracking-tight">This link does not work</h1>
          <p className="text-[13px] text-muted">Reset links expire after a short time and can be used once. Ask for a new one.</p>
          <Link href="/forgot" className="inline-block text-[13px] text-accent underline">Send a new link</Link>
        </div>
      )}
      {state === "ready" && (
        <form onSubmit={submit} className={card}>
          <h1 className="text-lg font-semibold tracking-tight">Choose a new password</h1>
          <Field label="New password" hint="At least 6 characters."><Input type="password" required minLength={6} autoFocus autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          <Field label="Repeat the new password"><Input type="password" required minLength={6} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
          {msg && <p role="alert" className="text-[12px] text-danger">{msg}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Please wait" : "Save new password"}</Button>
        </form>
      )}
      {state === "done" && (
        <div className={card} role="status">
          <h1 className="text-lg font-semibold tracking-tight">Password changed</h1>
          <p className="text-[13px] text-muted">You are signed in with your new password.</p>
          <Link href="/home" className="inline-block text-[13px] text-accent underline">Continue to APPLY</Link>
        </div>
      )}
    </Shell>
  );
}
