"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Award, CalendarDays, Columns3, FolderOpen, GraduationCap, LayoutGrid, ListChecks } from "lucide-react";
import { SECTIONS } from "@/lib/sections";
import { useStore, uniName } from "@/lib/store";
import { daysUntil, fmtDate } from "@/lib/dates";
import { Card, Countdown } from "@/components/ui";
import { QuoteCycler } from "@/components/QuoteCycler";

const PRIO = { high: 0, medium: 1, low: 2 } as const;

const LINKS = [
  ["/overview", "Overview", "Progress, deadlines and priorities in one view", LayoutGrid],
  ["/universities", "My Universities", "Your list and each university's workspace", GraduationCap],
  ["/tasks", "Tasks & Checklist", "What to do, by category and due date", ListChecks],
  ["/calendar", "Deadline Calendar", "Every deadline in month or list view", CalendarDays],
  ["/requirements", "Requirements", "Compare what universities ask for", Columns3],
  ["/documents", "Documents", "Essays, transcripts and score reports", FolderOpen],
  ["/offers", "Offers & Decisions", "Results, conditions and your final choice", Award],
] as const;
const sec = (href: string) => SECTIONS.find((s) => s.href === href)!;

export default function Home() {
  const { data, calendarItems } = useStore();
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    setHour(new Date().getHours());
  }, []);

  const greeting = hour === null ? "Welcome" : hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = data.profile.name.trim().split(" ")[0];

  const open = data.tasks.filter((t) => t.status !== "done");
  const next = [...open].sort((a, b) => {
    const da = a.dueDate ? daysUntil(a.dueDate) : 9999;
    const db = b.dueDate ? daysUntil(b.dueDate) : 9999;
    return da - db || PRIO[a.priority] - PRIO[b.priority];
  })[0];
  const upcoming = calendarItems.filter((c) => !c.completed && daysUntil(c.date) >= 0 && daysUntil(c.date) <= 14).length;
  const submitted = data.universities.filter((u) => ["submitted", "interview", "offer", "rejected"].includes(u.status)).length;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-coral/20 bg-coral-soft px-6 py-6 sm:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">{greeting}{first ? `, ${first}` : ""}.</h1>
        <div className="mt-4"><QuoteCycler /></div>
      </div>

      <Card className="mt-8">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-[13px] font-semibold"><span className="h-2 w-2 rounded-full bg-amber" />Your next step</div>
        <div className="px-4 py-4">
          {data.universities.length === 0 ? (
            <>
              <p className="text-[14px]">Start with one university you are curious about.</p>
              <Link href="/universities" className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline">Add a university <ArrowRight size={13} /></Link>
            </>
          ) : next ? (
            <>
              <p className="text-[14px] font-medium">{next.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                {[next.universityId ? uniName(data, next.universityId) : "General", next.dueDate && `due ${fmtDate(next.dueDate)}`].filter(Boolean).join(" · ")}
                {next.dueDate && <Countdown date={next.dueDate} />}
              </p>
              <Link href="/tasks" className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline">Open your tasks <ArrowRight size={13} /></Link>
            </>
          ) : (
            <p className="text-[14px]">Every task is done. Check your deadlines, or add the next thing you need to do.</p>
          )}
        </div>
        <div className="border-t border-line px-4 py-3 text-[12px] text-muted" suppressHydrationWarning>
          {data.universities.length} {data.universities.length === 1 ? "university" : "universities"}, {submitted} submitted, {open.length} open {open.length === 1 ? "task" : "tasks"}, {upcoming} {upcoming === 1 ? "deadline" : "deadlines"} in the next 14 days.
        </div>
      </Card>

      <h2 className="mb-2 mt-10 text-[13px] font-semibold">Go to</h2>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface shadow-card">
        {LINKS.map(([href, label, desc, Icon]) => (
          <li key={href}>
            <Link href={href} className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-subtle/50">
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md" style={{ background: sec(href).soft }}><Icon size={16} style={{ color: sec(href).color }} /></span>
                <span><span className="block text-[13px] font-medium">{label}</span><span className="block text-[12px] text-muted">{desc}</span></span>
              </span>
              <ArrowRight size={14} className="shrink-0 text-faint" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
