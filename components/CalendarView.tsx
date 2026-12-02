"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useStore, uniName } from "@/lib/store";
import type { CalendarItem, DeadlineCategory } from "@/lib/types";
import { DEADLINE_CATEGORY_LABEL } from "@/lib/types";
import { fmtDate, monthLabel, toISO, today, urgency } from "@/lib/dates";
import { Button, Card, Check_, Countdown, Empty, Pill, Segmented, Select, cx, urgencyBg } from "./ui";
import { ConfirmDelete, DeadlineForm } from "./forms";

type View = "month" | "list" | "upcoming";

export function CalendarView({ universityId }: { universityId?: string }) {
  const { data, calendarItems, toggleDeadline, deleteDeadline } = useStore();
  const [picked, setView] = useState<View | null>(null);
  const view: View = picked ?? (universityId ? "list" : data.profile.calendarView ?? "month");
  const [cat, setCat] = useState<"" | DeadlineCategory>("");
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(today());
  const [editing, setEditing] = useState<{ id?: string; date?: string } | null>(null);
  const [deleting, setDeleting] = useState<CalendarItem | null>(null);

  const items = useMemo(
    () => calendarItems.filter((c) => (!universityId || c.universityId === universityId) && (!cat || c.category === cat)),
    [calendarItems, universityId, cat],
  );

  const actions = (c: CalendarItem) =>
    c.derived ? (
      <Link href={c.id.startsWith("offer-") ? "/offers" : `/universities/view?id=${c.universityId}`} className="text-[11px] text-accent hover:underline">{c.id.startsWith("offer-") ? "Set in Offers" : "Set by status"}</Link>
    ) : (
      <div className="flex">
        <button aria-label={`Edit ${c.title}`} onClick={() => setEditing({ id: c.id })} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-ink"><Pencil size={13} /></button>
        <button aria-label={`Delete ${c.title}`} onClick={() => setDeleting(c)} className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={13} /></button>
      </div>
    );

  const row = (c: CalendarItem) => {
    const u = urgency(c.date, c.completed);
    return (
      <li key={c.id} className="flex items-center gap-3 px-4 py-2.5">
        {c.derived ? <span className="h-4 w-4 shrink-0" /> : <Check_ checked={c.completed} onChange={() => toggleDeadline(c.id)} label={`Mark ${c.title} ${c.completed ? "not done" : "done"}`} />}
        <div className="min-w-0 flex-1">
          <p className={cx("truncate text-[13px] font-medium", c.completed && "text-faint line-through")}>{c.title}</p>
          <p className="truncate text-[12px] text-muted">
            {[!universityId && c.universityId && uniName(data, c.universityId), fmtDate(c.date)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Pill>{DEADLINE_CATEGORY_LABEL[c.category]}</Pill>
        <span className={cx("hidden sm:inline-flex", u === "done" && "")}><Countdown date={c.date} completed={c.completed} /></span>
        {actions(c)}
      </li>
    );
  };

  const toolbar = (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {!universityId && (
        <Segmented value={view} onChange={setView} options={[{ value: "month", label: "Month" }, { value: "list", label: "List" }, { value: "upcoming", label: "Upcoming" }]} />
      )}
      <Select aria-label="Filter by category" className="w-48" value={cat} onChange={(e) => setCat(e.target.value as DeadlineCategory | "")}>
        <option value="">All categories</option>
        {(Object.keys(DEADLINE_CATEGORY_LABEL) as DeadlineCategory[]).map((c) => <option key={c} value={c}>{DEADLINE_CATEGORY_LABEL[c]}</option>)}
      </Select>
      <Button variant="primary" className="ml-auto" onClick={() => setEditing({})}><Plus size={14} /> New deadline</Button>
    </div>
  );

  let body;
  if (view === "month") {
    const first = new Date(ym.y, ym.m, 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const cells = Array.from({ length: 42 }, (_, i) => new Date(ym.y, ym.m, 1 - offset + i));
    const byDate = new Map<string, CalendarItem[]>();
    items.forEach((c) => byDate.set(c.date, [...(byDate.get(c.date) ?? []), c]));
    const shift = (n: number) => setYm((p) => { const d = new Date(p.y, p.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
    const dayItems = byDate.get(selected) ?? [];
    body = (
      <>
        <Card>
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h2 className="text-[13px] font-semibold">{monthLabel(ym.y, ym.m)}</h2>
            <div className="flex items-center gap-1">
              <Button variant="ghost" onClick={() => { setYm({ y: now.getFullYear(), m: now.getMonth() }); setSelected(today()); }}>Today</Button>
              <button aria-label="Previous month" onClick={() => shift(-1)} className="rounded p-1.5 text-muted hover:bg-subtle"><ChevronLeft size={15} /></button>
              <button aria-label="Next month" onClick={() => shift(1)} className="rounded p-1.5 text-muted hover:bg-subtle"><ChevronRight size={15} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-b border-line text-center text-[11px] text-faint">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-1.5">{d}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((d, i) => {
              const iso = toISO(d);
              const list = byDate.get(iso) ?? [];
              const inMonth = d.getMonth() === ym.m;
              const isToday = iso === today();
              return (
                <button key={i} onClick={() => setSelected(iso)} aria-label={`${fmtDate(iso)}, ${list.length} deadlines`}
                  className={cx("min-h-[64px] border-b border-r border-line p-1 text-left align-top transition-colors hover:bg-subtle/60 sm:min-h-[84px] sm:p-1.5",
                    !inMonth && "bg-canvas/60", selected === iso && "bg-accent-soft/60", (i + 1) % 7 === 0 && "border-r-0")}>
                  <span className={cx("inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] tabular-nums",
                    isToday ? "bg-coral text-white" : inMonth ? "text-ink" : "text-faint")}>{d.getDate()}</span>
                  <span className="mt-0.5 hidden space-y-0.5 sm:block">
                    {list.slice(0, 2).map((c) => (
                      <span key={c.id} className={cx("block truncate rounded px-1 py-0.5 text-[10.5px] leading-tight", urgencyBg[urgency(c.date, c.completed)])}>{c.title}</span>
                    ))}
                    {list.length > 2 && <span className="block px-1 text-[10.5px] text-faint">+{list.length - 2} more</span>}
                  </span>
                  {list.length > 0 && <span className="mt-1 flex gap-0.5 sm:hidden">{list.slice(0, 3).map((c) => <span key={c.id} className={cx("h-1.5 w-1.5 rounded-full", urgencyBg[urgency(c.date, c.completed)])} />)}</span>}
                </button>
              );
            })}
          </div>
        </Card>
        <Card className="mt-4">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-semibold">{fmtDate(selected)}</h2>
            <Button variant="ghost" onClick={() => setEditing({ date: selected })}><Plus size={13} /> Add</Button>
          </div>
          {dayItems.length === 0 ? <Empty title="Nothing due this day" /> : <ul className="divide-y divide-line">{dayItems.map(row)}</ul>}
        </Card>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <Legend c="bg-danger" t="Overdue or within 3 days" /><Legend c="bg-warn" t="Within 14 days" /><Legend c="bg-faint" t="Later" /><Legend c="bg-ok" t="Completed" />
        </p>
      </>
    );
  } else {
    const list = view === "upcoming" ? items.filter((c) => !c.completed && c.date >= today()).slice(0, 15) : items;
    const overdue = view === "list" ? [] : items.filter((c) => !c.completed && c.date < today());
    body = (
      <Card>
        {overdue.length > 0 && (
          <>
            <div className="border-b border-line bg-danger-soft px-4 py-1.5 text-[11px] font-medium text-danger">Overdue</div>
            <ul className="divide-y divide-line border-b border-line">{overdue.map(row)}</ul>
          </>
        )}
        {list.length === 0 ? (
          <Empty title="No deadlines" body="Add application deadlines on your universities, or create a custom one." action={<Button variant="primary" onClick={() => setEditing({})}><Plus size={14} /> New deadline</Button>} />
        ) : <ul className="divide-y divide-line">{list.map(row)}</ul>}
      </Card>
    );
  }

  const editingItem = editing?.id ? data.deadlines.find((d) => d.id === editing.id) : undefined;
  return (
    <>
      {toolbar}
      {body}
      {editing && <DeadlineForm initial={editingItem} defaultDate={editing.date} universityId={universityId} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDelete title="Delete deadline?" body={`"${deleting.title}" will be removed.`} onConfirm={() => deleteDeadline(deleting.id)} onClose={() => setDeleting(null)} />}
    </>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return <span className="inline-flex items-center gap-1.5"><span className={cx("h-2 w-2 rounded-full", c)} />{t}</span>;
}
