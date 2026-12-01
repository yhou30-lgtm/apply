"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Award, CalendarDays, Columns3, FolderOpen, GraduationCap, LayoutGrid, ListChecks, Menu, Settings as SettingsIcon, X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { cx } from "./ui";

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutGrid },
  { href: "/universities", label: "My Universities", icon: GraduationCap },
  { href: "/calendar", label: "Deadline Calendar", icon: CalendarDays },
  { href: "/requirements", label: "Requirements", icon: Columns3, soon: true },
  { href: "/documents", label: "Documents", icon: FolderOpen, soon: true },
  { href: "/tasks", label: "Tasks & Checklist", icon: ListChecks },
  { href: "/offers", label: "Offers & Decisions", icon: Award, soon: true },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { data } = useStore();
  const p = data.profile;
  const name = p.name || "Student";
  const sub = [p.curriculum, p.entryYear && `Class of ${p.entryYear}`].filter(Boolean).join(" · ") || "Set up your profile";
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-4">
        <Link href="/overview" onClick={onNavigate} className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink text-[12px] font-semibold text-white">A</span>
          <span className="text-[14px] font-semibold tracking-tight">APPLY</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 px-2 py-2" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon, soon }) => {
          const active = path.startsWith(href);
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
              className={cx("flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors",
                active ? "bg-subtle font-medium text-ink" : "text-muted hover:bg-subtle/70 hover:text-ink")}>
              <Icon size={15} strokeWidth={1.8} />
              <span className="flex-1">{label}</span>
              {soon && <span className="rounded bg-subtle px-1 text-[10px] text-faint">Soon</span>}
            </Link>
          );
        })}
      </nav>
      <Link href="/settings" onClick={onNavigate} className="m-2 flex items-center gap-2.5 rounded-md border border-line bg-surface p-2 hover:bg-subtle/60">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent-ink">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium">{name}</span>
          <span className="block truncate text-[11px] text-muted">{sub}</span>
        </span>
      </Link>
    </div>
  );
}

function LoadingScreen({ error }: { error: string }) {
  const { reload, resetAll } = useStore();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, []);
  if (error || slow) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center" role="alert">
        <p className="text-[14px] font-medium">Your workspace did not load.</p>
        <p className="max-w-sm text-[13px] text-muted">
          {error || "This is taking longer than expected. Your browser may be blocking local storage (private mode or a restricted frame)."}
        </p>
        <div className="flex gap-2">
          <button onClick={() => { setSlow(false); reload(); }} className="h-8 rounded-md bg-ink px-3 text-[13px] font-medium text-white">Try again</button>
          <button
            onClick={() => { try { localStorage.removeItem("apply.v1"); } catch { /* storage blocked */ } resetAll(); reload(); }}
            className="h-8 rounded-md border border-line bg-surface px-3 text-[13px]"
          >Reset local data</button>
          <Link href="/" className="inline-flex h-8 items-center rounded-md border border-line bg-surface px-3 text-[13px]">Home</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center text-[13px] text-muted" role="status">
      <span>Loading your workspace</span>
      <noscript>APPLY is a browser app and needs JavaScript. The home page explains what it does.</noscript>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, data, error, hasDemo, clearDemo, preview } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(!supabaseConfigured);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: s }) => {
      if (s.session) setAuthed(true); else router.replace("/login");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (!s) router.replace("/login");
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    if (ready && authed && !data.profile.onboarded && !preview) router.replace("/onboarding");
  }, [ready, authed, data.profile.onboarded, preview, router]);

  if (!ready || !authed || (!data.profile.onboarded && !preview)) {
    return <LoadingScreen error={error} />;
  }

  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-canvas lg:block"><Sidebar /></aside>

      <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded p-1 hover:bg-subtle"><Menu size={18} /></button>
        <span className="text-[14px] font-semibold">APPLY</span>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-line bg-canvas shadow-pop">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-2 top-3 rounded p-1 hover:bg-subtle"><X size={16} /></button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {hasDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-warn-soft px-4 py-2 text-[12px] text-warn sm:px-8">
          <span>Demo data. Universities, deadlines and tasks marked as demo are illustrative and are not official admissions information.</span>
          {preview ? (
            <Link href="/onboarding" className="font-medium underline underline-offset-2">Set up my own workspace</Link>
          ) : (
            <button onClick={clearDemo} className="font-medium underline underline-offset-2">Clear demo data</button>
          )}
        </div>
      )}
      {error && <div className="border-b border-line bg-danger-soft px-4 py-2 text-[12px] text-danger sm:px-8">{error}</div>}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
