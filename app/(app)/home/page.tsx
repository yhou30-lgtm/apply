"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Award, CalendarDays, Columns3, FolderOpen, GraduationCap, LayoutGrid, ListChecks } from "lucide-react";
import { SECTIONS } from "@/lib/sections";
import { useStore } from "@/lib/store";
import { QuoteCycler } from "@/components/QuoteCycler";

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
  const { data } = useStore();
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    setHour(new Date().getHours());
  }, []);

  const greeting = hour === null ? "Welcome" : hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = data.profile.name.trim().split(" ")[0];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-coral/20 bg-coral-soft px-6 py-6 sm:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">{greeting}{first ? `, ${first}` : ""}.</h1>
        {data.profile.showQuotes !== false && <div className="mt-4"><QuoteCycler /></div>}
      </div>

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
