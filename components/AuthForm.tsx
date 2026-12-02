"use client";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { useStore } from "@/lib/store";
import { Eye, EyeOff } from "lucide-react";
import { Button, Field, Input, cx } from "./ui";

export function AuthForm({ mode }: { mode: "in" | "up" }) {
  const router = useRouter();
  const { user } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [password2, setPassword2] = useState("");
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<"student" | "counsellor">("student");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) router.replace("/home"); }, [user, router]);

  const shell = (children: React.ReactNode) => (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <Link href="/" className="mb-6 flex items-center gap-2">
        <LogoMark size={24} />
        <span className="text-[14px] font-semibold">APPLY</span>
      </Link>
      {children}
    </div>
  );

  if (!supabaseConfigured || !supabase) {
    return shell(
      <div className="rounded-lg border border-line bg-surface p-5 text-[13px] text-muted shadow-card">
        <p className="font-medium text-ink">Accounts are not turned on yet.</p>
        <p className="mt-1">This copy of APPLY has no online storage connected, so your work is saved in this browser only.</p>
        <Link href="/home" className="mt-3 inline-block text-accent underline">Continue without an account</Link>
      </div>,
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "up" && password !== password2) { setOk(false); setMsg("The two passwords do not match."); return; }
    setBusy(true); setMsg(""); setOk(false);
    try {
      if (mode === "in") {
        const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password });
        if (error) setMsg(error.message);
        // On success the auth listener loads the account and the effect above redirects.
      } else {
        const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
        const { data, error } = await supabase!.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}${base}/home/`, data: { apply_role: role, display_name: name.trim() } },
        });
        if (error) setMsg(error.message);
        else if (!data.session) { setOk(true); setMsg("Check your email and click the confirmation link, then sign in."); }
      }
    } catch (x) {
      setMsg(`Could not reach the account service: ${(x as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return shell(
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-line bg-surface p-5 shadow-card">
      <h1 className="text-lg font-semibold tracking-tight">{mode === "in" ? "Sign in" : "Create your account"}</h1>
      <p className="text-[12px] text-muted">{mode === "in" ? "Your workspace and files are saved to your account." : "Free. Your workspace and files are saved online. Only you, and any counsellor you approve, can open them."}</p>
      {mode === "up" && (
        <>
          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-muted">I am a</span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
              {([["student", "Student", "Plan my own applications"], ["counsellor", "Counsellor", "Help students I advise"]] as const).map(([v, t, d]) => (
                <button key={v} type="button" role="radio" aria-checked={role === v} onClick={() => setRole(v)}
                  className={cx("rounded-md border p-2.5 text-left transition-colors", role === v ? "border-accent bg-accent-soft" : "border-line bg-surface hover:bg-subtle")}>
                  <span className="block text-[13px] font-medium">{t}</span>
                  <span className="block text-[11px] text-muted">{d}</span>
                </button>
              ))}
            </div>
          </div>
          <Field label="Your name"><Input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        </>
      )}
      <Field label="Email"><Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Password" hint={mode === "up" ? "At least 6 characters." : undefined}>
        <div className="relative">
          <Input type={show ? "text" : "password"} required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="pr-9" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
            className="absolute right-1.5 top-1.5 rounded p-0.5 text-muted hover:text-ink">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
      </Field>
      {mode === "up" && (
        <Field label="Repeat password">
          <Input type={show ? "text" : "password"} required minLength={6} autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
        </Field>
      )}
      {mode === "in" && <p className="-mt-1 text-right text-[12px]"><Link className="text-accent underline" href="/forgot">Forgot password?</Link></p>}
      {msg && <p role={ok ? "status" : "alert"} className={ok ? "text-[12px] text-ok" : "text-[12px] text-danger"}>{msg}</p>}
      <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Please wait" : mode === "in" ? "Sign in" : "Create account"}</Button>
      <p className="text-center text-[12px] text-muted">
        {mode === "in" ? <>New here? <Link className="text-accent underline" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="text-accent underline" href="/login">Sign in</Link></>}
      </p>
      <p className="text-center text-[12px]"><Link className="text-muted hover:text-ink" href="/home">Continue without an account</Link></p>
    </form>,
  );
}
