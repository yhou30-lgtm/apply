"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, Countdown, Empty, PageHeader, Segmented } from "@/components/ui";
import { useStore, uniName } from "@/lib/store";
import { DEADLINE_CATEGORY_LABEL } from "@/lib/types";
import { fmtDate, today, urgency } from "@/lib/dates";
import type { Urgency } from "@/lib/dates";

const DOT: Record<Urgency, string> = { overdue: "bg-danger", urgent: "bg-danger", soon: "bg-warn", normal: "bg-faint", done: "bg-ok" };

export default function Page() {
  const { data, calendarItems } = useStore();
  const [show, setShow] = useState<"open" | "all">("open");
  const items = useMemo(() => calendarItems.filter((c) => show === "all" || !c.completed), [calendarItems, show]);
  const months = useMemo(() => {
    const m = new Map<string, typeof items>();
    for (const c of items) { const k = c.date.slice(0, 7); m.set(k, [...(m.get(k) ?? []), c]); }
    return [...m.entries()];
  }, [items]);
  const label = (k: string) => new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });
  return (
    <>
      <PageHeader title="Timeline View" subtitle="Every deadline in order, with the days left."
        actions={<Segmented value={show} onChange={setShow} options={[{ value: "open", label: "Not done" }, { value: "all", label: "All" }]} />} />
      {months.length === 0 ? (
        <Card><Empty title="No deadlines yet" body="Add university deadlines or other dates and they appear here in order." /></Card>
      ) : (
        <div className="space-y-8">
          {months.map(([k, list]) => (
            <section key={k}>
              <h2 className="mb-3 text-[13px] font-semibold">{label(k)}</h2>
              <ol className="relative ml-2 space-y-3 border-l border-line pl-6">
                {list.map((c) => {
                  const u = urgency(c.date, c.completed);
                  return (
                    <li key={c.id} className="relative">
                      <span aria-hidden className={`absolute -left-[31px] top-3 h-2.5 w-2.5 rounded-full ring-4 ring-canvas ${DOT[u]}`} />
                      <Card className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div className="min-w-0">
                          <p className={`text-[13px] font-medium ${c.completed ? "text-faint line-through" : ""}`}>{c.title}</p>
                          <p className="text-[12px] text-muted">
                            {[fmtDate(c.date), c.universityId && uniName(data, c.universityId), DEADLINE_CATEGORY_LABEL[c.category]].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <Countdown date={c.date} completed={c.completed} />
                      </Card>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
      <p className="mt-6 text-[12px] text-faint">Today is {fmtDate(today())}. To add or edit a deadline, use <Link href="/calendar" className="text-accent hover:underline">Calendar View</Link>.</p>
    </>
  );
}
