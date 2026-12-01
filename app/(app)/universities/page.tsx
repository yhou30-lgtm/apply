"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useStore, uniProgress } from "@/lib/store";
import type { Priority, Status, University } from "@/lib/types";
import { STATUS_LABEL, STATUS_ORDER } from "@/lib/types";
import { fmtDate, urgency } from "@/lib/dates";
import { Button, Card, Countdown, Empty, Input, PageHeader, PriorityTag, Progress, Select, StatusBadge, urgencyText, cx } from "@/components/ui";
import { ConfirmDelete, UniversityForm } from "@/components/forms";

type Sort = "deadline" | "name" | "priority" | "status";
const PRIO = { high: 0, medium: 1, low: 2 } as const;

export default function Universities() {
  const { data, deleteUniversity } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | Status>("");
  const [priority, setPriority] = useState<"" | Priority>("");
  const [country, setCountry] = useState("");
  const [sort, setSort] = useState<Sort>("deadline");
  const [editing, setEditing] = useState<University | "new" | null>(null);
  const [deleting, setDeleting] = useState<University | null>(null);

  const countries = useMemo(() => [...new Set(data.universities.map((u) => u.country).filter(Boolean))], [data.universities]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.universities
      .filter((u) => (!status || u.status === status) && (!priority || u.priority === priority) && (!country || u.country === country))
      .filter((u) => !s || [u.name, u.course, u.country, u.platform].some((x) => x.toLowerCase().includes(s)))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "priority") return PRIO[a.priority] - PRIO[b.priority];
        if (sort === "status") return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
        return (a.deadline || "9999").localeCompare(b.deadline || "9999");
      });
  }, [data.universities, q, status, priority, country, sort]);

  const filtered = q || status || priority || country;

  return (
    <>
      <PageHeader
        title="My Universities"
        subtitle={`${data.universities.length} in your list`}
        actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus size={14} /> Add university</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-2.5 top-2.5 text-faint" />
          <Input aria-label="Search universities" className="pl-8" placeholder="Search name, course, country" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select aria-label="Filter by status" className="w-40" value={status} onChange={(e) => setStatus(e.target.value as Status | "")}>
          <option value="">All statuses</option>
          {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </Select>
        <Select aria-label="Filter by priority" className="w-36" value={priority} onChange={(e) => setPriority(e.target.value as Priority | "")}>
          <option value="">All priorities</option>
          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </Select>
        <Select aria-label="Filter by country" className="w-40" value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">All countries</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select aria-label="Sort" className="w-40" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="deadline">Sort: Deadline</option>
          <option value="name">Sort: Name</option>
          <option value="priority">Sort: Priority</option>
          <option value="status">Sort: Status</option>
        </Select>
      </div>

      <Card>
        {list.length === 0 ? (
          filtered ? (
            <Empty title="No matches" body="No university fits those filters." action={<Button onClick={() => { setQ(""); setStatus(""); setPriority(""); setCountry(""); }}>Clear filters</Button>} />
          ) : (
            <Empty title="No universities yet" body="Add the universities you are considering. You can change anything later." action={<Button variant="primary" onClick={() => setEditing("new")}><Plus size={14} /> Add university</Button>} />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-4 py-2.5 font-medium">University</th>
                  <th className="px-2 py-2.5 font-medium">Platform</th>
                  <th className="px-2 py-2.5 font-medium">Deadline</th>
                  <th className="px-2 py-2.5 font-medium">Status</th>
                  <th className="px-2 py-2.5 font-medium">Priority</th>
                  <th className="px-2 py-2.5 font-medium">Tasks</th>
                  <th className="w-20 px-2 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((u) => {
                  const p = uniProgress(data, u.id);
                  const closed = ["submitted", "interview", "offer", "rejected", "withdrawn"].includes(u.status);
                  return (
                    <tr key={u.id} className="group hover:bg-subtle/50">
                      <td className="px-4 py-2.5">
                        <Link href={`/universities/view?id=${u.id}`} className="block">
                          <span className="font-medium text-ink group-hover:underline">{u.name}</span>
                          {u.demo && <span className="ml-2 rounded bg-warn-soft px-1 text-[10px] text-warn">Demo</span>}
                          <span className="block text-[12px] text-muted">{[u.course, u.country].filter(Boolean).join(" · ") || "Details not set"}</span>
                        </Link>
                      </td>
                      <td className="px-2 py-2.5 text-muted">{u.platform || "Not set"}</td>
                      <td className="px-2 py-2.5">
                        {u.deadline ? (
                          <>
                            <span className={cx("tabular-nums", urgencyText[urgency(u.deadline, closed)])}>{fmtDate(u.deadline)}</span>
                            <span className="mt-0.5 block"><Countdown date={u.deadline} completed={closed} /></span>
                          </>
                        ) : <span className="text-faint">Not set</span>}
                      </td>
                      <td className="px-2 py-2.5"><StatusBadge status={u.status} /></td>
                      <td className="px-2 py-2.5"><PriorityTag priority={u.priority} /></td>
                      <td className="px-2 py-2.5"><Progress done={p.done} total={p.total} /></td>
                      <td className="px-2 py-2.5">
                        <div className="flex justify-end gap-0.5">
                          <button aria-label={`Edit ${u.name}`} onClick={() => setEditing(u)} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-ink"><Pencil size={14} /></button>
                          <button aria-label={`Delete ${u.name}`} onClick={() => setDeleting(u)} className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && <UniversityForm initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDelete
          title={`Delete ${deleting.name}?`}
          body="This also removes its tasks, deadlines and history. This cannot be undone."
          onConfirm={() => deleteUniversity(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
