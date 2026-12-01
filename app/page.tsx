import Link from "next/link";
import { HomeButtons } from "@/components/HomeButtons";
import { supabaseConfigured } from "@/lib/supabase";
import { COUNTRIES } from "@/lib/types";
import { Award, CalendarDays, Columns3, FolderOpen, GraduationCap, LayoutGrid, ListChecks } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { HeroMock } from "@/components/HeroMock";
import { CountUp, Reveal } from "@/components/Motion";

const FEATURES = [
  { t: "My Universities", d: "One list for every university you apply to: country, course, platform (UCAS, Common App, university portals), deadline, status, priority and notes. Search, filter and sort. Each university has its own workspace with tasks, deadlines, notes and history." },
  { t: "Deadline Calendar", d: "Month, list and upcoming views. Deadlines are grouped as application, essay, test, recommendation, interview, scholarship or custom, and colored by urgency: red for overdue or within 3 days, orange within 14 days, green when done." },
  { t: "Tasks & Checklist", d: "Tasks by category (research, essays, academic documents, tests, recommendations, interviews, submission), with due date, priority and status. Switch between list and Kanban. Filter by university, category, priority and status." },
  { t: "Requirements matrix", d: "Compare what each university asks for side by side. Rows start empty (academic requirements, subjects, predicted grades, IELTS/TOEFL, SAT/ACT, essays, letters, interviews, entrance exams). You fill each cell, add an official source link and tick it off. You can add custom rows." },
  { t: "Document vault", d: "Track every application document by category and status, link it to the universities that require it, keep numbered versions and attach files. Files stay in your browser." },
  { t: "Offers & Decisions", d: "Record decisions, conditions, required grades and response deadlines, compare offers side by side, and mark your final choice. UCAS Firm and Insurance choices are optional." },
  { t: "Overview", d: "Applications submitted, tasks remaining, the next deadlines with day counts, today's priorities you can tick off, progress per university, and recent activity." },
];
const TONE: Record<string, string> = {
  "My Universities": "#2F5BC2", "Deadline Calendar": "#B7791F", "Tasks & Checklist": "#0A7EA4",
  "Requirements matrix": "#7A4FD0", "Document vault": "#C2418E", "Offers & Decisions": "#6A8F1E", Overview: "#0F766E",
};
const ICON = {
  "My Universities": GraduationCap, "Deadline Calendar": CalendarDays, "Tasks & Checklist": ListChecks,
  "Requirements matrix": Columns3, "Document vault": FolderOpen, "Offers & Decisions": Award, Overview: LayoutGrid,
} as const;
const STATUSES = ["Researching", "Preparing", "Ready to submit", "Submitted", "Interview", "Offer received", "Rejected", "Withdrawn"];
const SAMPLE = [
  ["Example University A", "Economics", "UCAS", "Preparing", "38 days left"],
  ["Example University B", "Business and Finance", "Common App", "Preparing", "24 days left"],
  ["Example University C", "Economics and Finance", "University portal", "Ready to submit", "9 days left"],
  ["Example University D", "Business Analytics", "University portal", "Submitted", "Done"],
];

export default function Landing() {
  const ribbon = [...STATUSES, ...STATUSES];
  return (
    <div className="min-h-screen bg-canvas">
      <div className="hero-bg relative overflow-hidden text-white">
        <span className="blob -left-20 top-10 h-72 w-72 bg-teal-400/40" aria-hidden />
        <span className="blob right-0 top-40 h-80 w-80 bg-coral/40" style={{ animationDelay: "-5s" }} aria-hidden />
        <header className="relative mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <span className="flex items-center gap-2.5">
            <LogoMark size={30} animate />
            <span className="text-[15px] font-semibold tracking-tight">APPLY</span>
          </span>
          <Link href="/home" className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[13px] font-medium text-white backdrop-blur transition-colors hover:bg-white/20">Open the app</Link>
        </header>
        <section className="relative mx-auto grid max-w-5xl items-center gap-12 px-5 pb-20 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Reveal>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">One place to manage your <span className="grad-text">whole university application</span>.</h1>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75">
                APPLY is a workspace for students at international schools in China applying to the UK, US, Hong Kong, Singapore, Canada and elsewhere. It replaces the spreadsheets, notes and browser tabs with one tracker for universities, deadlines and tasks.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="hero-cta mt-7 flex flex-wrap gap-3"><HomeButtons /></div>
              <p className="mt-4 text-[12px] text-white/55">Made for A-Level, IB and AP students. With an account your work is saved online and opens on any device.</p>
            </Reveal>
          </div>
          <Reveal delay={200} className="flex justify-center lg:justify-end"><HeroMock /></Reveal>
        </section>
      </div>

      <div className="overflow-hidden border-b border-line bg-surface py-3" aria-hidden>
        <div className="marquee gap-3">
          {ribbon.map((t, i) => <span key={i} className="mx-1.5 whitespace-nowrap rounded-full border border-line bg-canvas px-3 py-1 text-[12px] text-muted">{t}</span>)}
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-5">
        <section className="grid grid-cols-3 gap-4 py-12 text-center" aria-label="At a glance">
          {[
            { n: FEATURES.length, l: "tools in one workspace" },
            { n: STATUSES.length, l: "application statuses to track" },
            { n: COUNTRIES.length - 1, l: "countries to pick from, plus Other" },
          ].map((x, i) => (
            <Reveal key={x.l} delay={i * 120}>
              <p className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl"><CountUp to={x.n} /></p>
              <p className="mt-1 text-[12px] text-muted sm:text-[13px]">{x.l}</p>
            </Reveal>
          ))}
        </section>

        <section className="pb-14" aria-label="A note for applicants">
          <Reveal>
            <div className="max-w-2xl rounded-r-xl border-l-4 border-coral bg-coral-soft py-5 pl-6 pr-6">
              <p className="text-[16px] leading-relaxed text-ink">Applying to university is a long process, and nobody finishes it in one sitting. You do not have to do it all today. You only have to do the next small thing.</p>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">Plenty of students feel behind at some point, and most are not. APPLY keeps the deadlines, drafts and decisions in one place, so you can stop holding all of it in your head.</p>
            </div>
          </Reveal>
        </section>

        <section className="pb-14" aria-label="Features">
          <Reveal><h2 className="mb-5 text-2xl font-semibold tracking-tight">Everything in one workspace</h2></Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f, i) => {
              const Icon = ICON[f.t as keyof typeof ICON];
              const tone = TONE[f.t] ?? "#0F766E";
              return (
                <Reveal key={f.t} delay={(i % 2) * 120}>
                  <div className="lift h-full overflow-hidden rounded-xl border border-line bg-surface shadow-card">
                    <span aria-hidden className="block h-1" style={{ background: tone }} />
                    <div className="p-5">
                      <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${tone}1A`, color: tone }}><Icon size={18} strokeWidth={2} /></span>
                      <h3 className="text-[15px] font-semibold">{f.t}</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{f.d}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="pb-14" aria-label="Sample">
          <Reveal>
            <h2 className="mb-1 text-[16px] font-semibold">What the university list looks like</h2>
            <p className="mb-3 text-[12px] text-faint">Illustrative sample with made-up universities and dates. Not real admissions information.</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-card">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead><tr className="border-b border-line text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-4 py-2.5 font-medium">University</th><th className="px-2 py-2.5 font-medium">Course</th><th className="px-2 py-2.5 font-medium">Platform</th><th className="px-2 py-2.5 font-medium">Status</th><th className="px-2 py-2.5 font-medium">Deadline</th>
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {SAMPLE.map((r) => (<tr key={r[0]} className="transition-colors hover:bg-accent-soft/50"><td className="px-4 py-2.5 font-medium">{r[0]}</td><td className="px-2 py-2.5 text-muted">{r[1]}</td><td className="px-2 py-2.5 text-muted">{r[2]}</td><td className="px-2 py-2.5">{r[3]}</td><td className="px-2 py-2.5 text-muted">{r[4]}</td></tr>))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[12px] text-muted">Statuses: {STATUSES.join(", ")}.</p>
          </Reveal>
        </section>

        <section className="pb-16" aria-label="Status">
          <Reveal>
            <h2 className="mb-2 text-[16px] font-semibold">What is built and what is not</h2>
            <ul className="space-y-1.5 text-[13px] text-muted">
              <li>Built: onboarding, overview, universities and workspaces, tasks, deadline calendar, requirements comparison matrix, document vault, offers and decisions, settings with backup and restore.</li>
              <li>Planned: a dependency map, a smart timeline and an AI assistant. None of these exist yet.</li>
              <li>APPLY does not supply admission requirements or deadlines. You enter them from each university's official site, so nothing in the app can be out of date because of APPLY.</li>
              <li>{supabaseConfigured ? "With an account, your workspace and uploaded files are saved online and private to you. Without one, they stay in this browser." : "Data is saved in your browser only for now. Uploaded files stay in this browser and are not part of the backup. Use Settings to export a backup."}</li>
            </ul>
          </Reveal>
        </section>
      </main>
      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-faint">APPLY, an early version.</footer>
    </div>
  );
}
