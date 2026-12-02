"use client";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Award, CalendarDays, ChevronRight, ClipboardCheck, Columns3, Compass, DatabaseBackup, FileText, GraduationCap, House, LayoutGrid,
  ListChecks, Menu, NotebookPen, SlidersHorizontal, Trophy, User, UserCheck, Users, X, type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { supabaseConfigured } from "@/lib/supabase";
import { SECTIONS } from "@/lib/sections";
import { cx } from "./ui";

const COLOR = Object.fromEntries(SECTIONS.map((s) => [s.href, s]));
type Leaf = { href: string; label: string };
type Item = Leaf & { icon: LucideIcon; children?: Leaf[] };
const TOP: Item[] = [
  { href: "/home", label: "Home", icon: House },
  { href: "/overview", label: "Overview", icon: LayoutGrid },
];
const GROUPS: { heading: string; items: Item[] }[] = [
  { heading: "Applications", items: [
    { href: "/universities", label: "My Universities", icon: GraduationCap },
    { href: "/offers", label: "Offers & Decisions", icon: Award },
  ] },
  { heading: "Planning", items: [
    { href: "/calendar", label: "Calendar", icon: CalendarDays, children: [
      { href: "/calendar", label: "Calendar View" }, { href: "/calendar/timeline", label: "Timeline View" },
    ] },
    { href: "/tasks", label: "Tasks & Checklist", icon: ListChecks },
  ] },
  { heading: "Materials", items: [
    { href: "/essays", label: "Essays & Writing", icon: FileText },
    { href: "/activities", label: "Activities & Achievements", icon: Trophy },
    { href: "/recommendations", label: "Recommendations", icon: UserCheck },
    { href: "/scores", label: "Test Scores & Academic Records", icon: ClipboardCheck },
  ] },
  { heading: "Research", items: [
    { href: "/explorer", label: "University Explorer", icon: Compass, children: [
      { href: "/explorer/discover", label: "Discover" }, { href: "/explorer/shortlist", label: "Shortlist" },
      { href: "/explorer/compare", label: "Compare" }, { href: "/explorer/guides", label: "Country & Application Guides" },
    ] },
    { href: "/requirements", label: "Requirements Matrix", icon: Columns3 },
    { href: "/research-notes", label: "Research Notes", icon: NotebookPen },
  ] },
  { heading: "Settings", items: [
    { href: "/settings/profile", label: "Profile", icon: User },
    { href: "/settings/preferences", label: "Preferences", icon: SlidersHorizontal },
    { href: "/settings/counsellors", label: "Counsellors", icon: Users },
    { href: "/settings/backup", label: "Data & Backup", icon: DatabaseBackup },
  ] },
];
const COUNSELLOR_NAV: Item[] = [
  { href: "/students", label: "Students", icon: Users },
  { href: "/account", label: "Account", icon: User },
];
const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

function NavItem({ item, path, onNavigate, badge }: { item: Item; path: string; onNavigate?: () => void; badge?: number }) {
  const sec = COLOR[`/${item.href.split("/")[1]}`] ?? COLOR[item.href];
  const Icon = item.icon;
  const inside = norm(path) === item.href || norm(path).startsWith(`${item.href}/`);
  const [open, setOpen] = useState(inside);
  useEffect(() => { if (inside) setOpen(true); }, [inside]);
  const row = "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors";
  if (!item.children) {
    return (
      <Link href={item.href} onClick={onNavigate} aria-current={inside ? "page" : undefined}
        style={inside ? { background: sec?.soft } : undefined}
        className={cx(row, inside ? "font-medium text-ink" : "text-muted hover:bg-subtle/70 hover:text-ink")}>
        <Icon size={15} strokeWidth={2} style={{ color: sec?.color }} />
        <span className="flex-1">{item.label}</span>
        {!!badge && <span className="rounded-full bg-coral px-1.5 text-[10px] font-semibold leading-4 text-white" aria-label={`${badge} waiting`}>{badge}</span>}
      </Link>
    );
  }
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className={cx(row, "w-full text-left", inside ? "font-medium text-ink" : "text-muted hover:bg-subtle/70 hover:text-ink")}>
        <Icon size={15} strokeWidth={2} style={{ color: sec?.color }} />
        <span className="flex-1">{item.label}</span>
        <ChevronRight size={13} className={cx("text-faint transition-transform", open && "rotate-90")} />
      </button>
      {open && (
        <div className="ml-[22px] mt-0.5 space-y-0.5 border-l border-line pl-2">
          {item.children.map((c) => {
            const on = norm(path) === c.href;
            return (
              <Link key={c.href} href={c.href} onClick={onNavigate} aria-current={on ? "page" : undefined}
                style={on ? { background: sec?.soft } : undefined}
                className={cx("flex min-h-7 items-center rounded-md px-2.5 py-1 text-[12.5px] leading-snug transition-colors", on ? "font-medium text-ink" : "text-muted hover:bg-subtle/70 hover:text-ink")}>
                {c.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { data, user, role, viewing, pendingRequests } = useStore();
  const counsellorHome = role === "counsellor" && !viewing;
  const p = data.profile;
  const name = counsellorHome ? (user?.email.split("@")[0] ?? "Counsellor") : p.name || "Student";
  const sub = [p.curriculum, p.entryYear && `Class of ${p.entryYear}`].filter(Boolean).join(" · ") || "Set up your profile";
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-4">
        <Link href="/" onClick={onNavigate} aria-label="APPLY, back to the start page" className="flex items-center gap-2">
          <LogoMark size={24} />
          <span className="text-[14px] font-semibold tracking-tight">APPLY</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Main">
        {counsellorHome ? (
          <div className="space-y-0.5">{COUNSELLOR_NAV.map((it) => <NavItem key={it.href} item={it} path={path} onNavigate={onNavigate} />)}</div>
        ) : (
          <>
            <div className="space-y-0.5">{TOP.map((it) => <NavItem key={it.href} item={it} path={path} onNavigate={onNavigate} />)}</div>
            {GROUPS.map((g) => (
              <div key={g.heading} className="mt-4">
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-faint">{g.heading}</p>
                <div className="space-y-0.5">
                  {g.items
                    // A counsellor working in a student's workspace cannot wipe it or manage the student's counsellor links.
                    .filter((it) => !(viewing && (it.href === "/settings/backup" || it.href === "/settings/counsellors")))
                    // Students only see the Counsellors page when accounts are on.
                    .filter((it) => it.href !== "/settings/counsellors" || role === "student")
                    .map((it) => <NavItem key={it.href} item={it} path={path} onNavigate={onNavigate} badge={it.href === "/settings/counsellors" ? pendingRequests : undefined} />)}
                </div>
              </div>
            ))}
          </>
        )}
      </nav>
      {supabaseConfigured && !user && (
        <Link href="/login" onClick={onNavigate} className="mx-2 mt-2 flex h-8 items-center justify-center rounded-md bg-accent text-[13px] font-medium text-white hover:bg-accent-ink">Sign in to save online</Link>
      )}
      <Link href={counsellorHome ? "/account" : "/settings/profile"} onClick={onNavigate} className="m-2 flex items-center gap-2.5 rounded-md border border-line bg-surface p-2 hover:bg-subtle/60">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-coral-soft text-[12px] font-semibold text-coral">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium">{name}</span>
          <span className="block truncate text-[11px] text-muted">{counsellorHome ? "Counsellor" : viewing ? `Viewing ${viewing.name || "student"}` : user?.email || sub}</span>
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
          <button onClick={() => { setSlow(false); reload(); }} className="h-8 rounded-md bg-accent px-3 text-[13px] font-medium text-white">Try again</button>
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

function MigrateModal() {
  const { pendingLocal, resolveLocal } = useStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!pendingLocal) return null;
  const go = async (c: "upload_remove" | "upload_keep" | "fresh") => {
    setBusy(true); setMsg("");
    const r = await resolveLocal(c);
    setBusy(false); setMsg(r);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div role="dialog" aria-modal="true" aria-label="Move your workspace to your account" className="w-full max-w-md rounded-lg border border-line bg-surface p-5 shadow-pop">
        <h2 className="text-[15px] font-semibold">Move this device's workspace to your account?</h2>
        <p className="mt-2 text-[13px] text-muted">
          This browser has a saved workspace ({pendingLocal.universities} {pendingLocal.universities === 1 ? "university" : "universities"}, {pendingLocal.documents} {pendingLocal.documents === 1 ? "document" : "documents"}). Your account is empty. Moving it saves it online so you can open it on any device.
        </p>
        {msg && <p role="alert" className="mt-2 text-[12px] text-danger">{msg}</p>}
        <div className="mt-4 flex flex-col gap-2">
          <button disabled={busy} onClick={() => go("upload_remove")} className="h-9 rounded-md bg-accent px-3 text-[13px] font-medium text-white disabled:opacity-50">{busy ? "Uploading" : "Upload and remove from this device"}</button>
          <button disabled={busy} onClick={() => go("upload_keep")} className="h-9 rounded-md border border-line bg-surface px-3 text-[13px] disabled:opacity-50">Upload and keep a copy here</button>
          <button disabled={busy} onClick={() => go("fresh")} className="h-9 rounded-md px-3 text-[13px] text-muted hover:bg-subtle disabled:opacity-50">Start fresh in my account (this device's copy stays untouched)</button>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, data, error, hasDemo, clearDemo, preview, user, role, viewing, stopViewing, notice, clearNotice } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);

  const counsellorHome = role === "counsellor" && !viewing;
  const counsellorPage = path.startsWith("/students") || path.startsWith("/account");
  const waitingForRole = !!user && role === null;

  useEffect(() => {
    if (ready && role !== "counsellor" && !data.profile.onboarded && !preview) router.replace("/onboarding");
  }, [ready, role, data.profile.onboarded, preview, router]);
  // Counsellors only see their own two pages until they open a student.
  useEffect(() => {
    if (ready && counsellorHome && !counsellorPage) router.replace("/students");
  }, [ready, counsellorHome, counsellorPage, router]);
  // The counsellor pages do not exist for students or guests.
  useEffect(() => {
    if (ready && !waitingForRole && role !== "counsellor" && counsellorPage) router.replace("/home");
  }, [ready, waitingForRole, role, counsellorPage, router]);

  if (!ready || waitingForRole || (role !== "counsellor" && !data.profile.onboarded && !preview) || (counsellorHome && !counsellorPage)) {
    return <LoadingScreen error={error} />;
  }

  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-canvas lg:block"><Sidebar /></aside>

      <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded p-1 hover:bg-subtle"><Menu size={18} /></button>
        <Link href="/" aria-label="APPLY, back to the start page" className="flex items-center gap-2"><LogoMark size={22} /><span className="text-[14px] font-semibold">APPLY</span></Link>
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
      {viewing && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-accent-soft px-4 py-2 text-[12px] text-accent-ink sm:px-8">
          <span>You are working in <strong>{viewing.name || "this student"}</strong>&apos;s workspace. What you change is saved to their account.</span>
          <button onClick={() => { stopViewing(); router.push("/students"); }} className="font-medium underline underline-offset-2">Back to students</button>
        </div>
      )}
      {notice && (
        <div role="status" className="flex items-center justify-between gap-3 border-b border-line bg-amber-soft px-4 py-2 text-[12px] text-amber sm:px-8">
          <span>{notice}</span>
          <button onClick={clearNotice} className="font-medium underline underline-offset-2">Dismiss</button>
        </div>
      )}
      {error && <div className="border-b border-line bg-danger-soft px-4 py-2 text-[12px] text-danger sm:px-8">{error}</div>}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      <MigrateModal />
    </div>
  );
}
