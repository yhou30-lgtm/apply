"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore, uniName, uniProgress } from "@/lib/store";
import { daysUntil, fmtShort, timeAgo, urgency } from "@/lib/dates";
import { Button, Card, Check_, Countdown, Empty, PageHeader, Progress, SectionHeader, StatusBadge, cx, urgencyBar } from "@/components/ui";
import { UniversityForm } from "@/components/forms";

const SUBMITTED = ["submitted", "interview", "offer", "rejected"];
const PRIO = { high: 0, medium: 1, low: 2 } as const;

export default function Overview() {
  const { data, calendarItems, toggleTask, loadDemo } = useStore();
  const [adding, setAdding] = useState(false);
  const { universities, tasks, activity, profile } = data;

  const openTasks = tasks.filter((t) => t.status !== "done");
  const upcoming = calendarItems.filter((c) => !c.completed).slice(0, 6);
  const nextWeek = calendarItems.filter((c) => !c.completed && daysUntil(c.date) >= 0 && daysUntil(c.date) <= 7).length;
  const priorities = [...openTasks]
    .sort((a, b) => {
      const da = a.dueDate ? daysUntil(a.dueDate) : 9999;
      const db = b.dueDate ? daysUntil(b.dueDate) : 9999;
      return da - db || PRIO[a.priority] - PRIO[b.priority];
    })
    .slice(0, 5);
  const recent = activity.slice(0, 6);

  const stats = [
    { label: "Universities", color: "#2F5BC2", value: universities.length, note: universities.filter((u) => u.priority === "high").length + " high priority" },
    { label: "Submitted", color: "#0F766E", value: universities.filter((u) => SUBMITTED.includes(u.status)).length, note: "of " + universities.length },
    { label: "Tasks remaining", color: "#0A7EA4", value: openTasks.length, note: openTasks.filter((t) => t.dueDate && daysUntil(t.dueDate) < 0).length + " overdue" },
    { label: "Deadlines, next 7 days", color: "#B7791F", value: nextWeek, note: calendarItems.filter((c) => !c.completed && daysUntil(c.date) < 0).length + " overdue" },
  ];

  const first = profile.name ? `, ${profile.name.split(" ")[0]}` : "";

  if (universities.length === 0) {
    return (
      <>
        <PageHeader title={`Welcome${first}`} subtitle="Add your first university to start building your application workspace." />
        <Card>
          <Empty
            title="No universities yet"
            body="Each university gets its own workspace with tasks, deadlines and notes. You can also load demo data to look around."
            action={
              <div className="flex gap-2">
                <Button variant="primary" onClick={() => setAdding(true)}><Plus size={14} /> Add university</Button>
                <Button onClick={loadDemo}>Load demo data</Button>
              </div>
            }
          />
        </Card>
        {adding && <UniversityForm onClose={() => setAdding(false)} />}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={`Overview`}
        subtitle={`Your application journey${first ? ", " + first.slice(2) : ""}. ${openTasks.length} open tasks across ${universities.length} universities.`}
        actions={<Button variant="primary" onClick={() => setAdding(true)}><Plus size={14} /> Add university</Button>}
      />

      <Card className="mb-6 grid grid-cols-2 divide-x divide-line lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={cx("px-4 py-3.5", i >= 2 && "max-lg:border-t max-lg:border-line")}>
            <p className="text-[12px] text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight" style={{ color: s.color }}>{s.value}</p>
            <p className="mt-0.5 text-[11px] text-faint">{s.note}</p>
          </div>
        ))}
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <SectionHeader title="Upcoming deadlines" action={<Link href="/calendar" className="text-[12px] text-accent hover:underline">Open calendar</Link>} />
            {upcoming.length === 0 ? <Empty title="No upcoming deadlines" body="Add application deadlines to your universities or create custom ones in the calendar." /> : (
              <ul className="divide-y divide-line">
                {upcoming.map((c) => {
                  const u = urgency(c.date, c.completed);
                  return (
                    <li key={c.id} className="relative flex items-center gap-3 px-4 py-2.5">
                      <span className={cx("absolute inset-y-2 left-0 w-0.5 rounded-r", urgencyBar[u])} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">{c.universityId ? uniName(data, c.universityId) : c.title}</p>
                        <p className="truncate text-[12px] text-muted">{c.universityId ? c.title : "General"}</p>
                      </div>
                      <span className="text-[12px] tabular-nums text-muted">{fmtShort(c.date)}</span>
                      <Countdown date={c.date} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <SectionHeader title="Application progress" action={<Link href="/universities" className="text-[12px] text-accent hover:underline">All universities</Link>} />
            <ul className="divide-y divide-line">
              {universities.map((u) => {
                const p = uniProgress(data, u.id);
                return (
                  <li key={u.id}>
                    <Link href={`/universities/view?id=${u.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-subtle/50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">{u.name}</p>
                        <p className="truncate text-[12px] text-muted">{u.course || "Course not set"}</p>
                      </div>
                      <div className="hidden sm:block"><Progress done={p.done} total={p.total} /></div>
                      <StatusBadge status={u.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <SectionHeader title="Today's priorities" action={<Link href="/tasks" className="text-[12px] text-accent hover:underline">All tasks</Link>} />
            {priorities.length === 0 ? <Empty title="Nothing open" body="All tasks are done. Add a new one from Tasks & Checklist." /> : (
              <ul className="divide-y divide-line">
                {priorities.map((t) => (
                  <li key={t.id} className="flex items-start gap-3 px-4 py-2.5">
                    <div className="pt-0.5"><Check_ checked={false} onChange={() => toggleTask(t.id)} label={`Complete ${t.title}`} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px]">{t.title}</p>
                      <p className="mt-0.5 truncate text-[12px] text-muted">
                        {[t.universityId ? uniName(data, t.universityId) : "General", t.dueDate && fmtShort(t.dueDate)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {t.dueDate && <Countdown date={t.dueDate} />}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <SectionHeader title="Recent activity" />
            {recent.length === 0 ? <Empty title="No activity yet" body="Completed tasks and status changes show up here." /> : (
              <ul className="divide-y divide-line">
                {recent.map((a) => (
                  <li key={a.id} className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                    <span className="text-[13px] text-ink">{a.text}</span>
                    <span className="shrink-0 text-[11px] text-faint">{timeAgo(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      {adding && <UniversityForm onClose={() => setAdding(false)} />}
    </>
  );
}
