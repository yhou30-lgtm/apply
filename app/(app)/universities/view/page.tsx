"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ChevronLeft, Pencil, Trash2 } from "lucide-react";
import { useStore, uniProgress } from "@/lib/store";
import type { Status } from "@/lib/types";
import { STATUS_LABEL, STATUS_ORDER } from "@/lib/types";
import { fmtDate, timeAgo } from "@/lib/dates";
import { Button, Card, Countdown, Empty, PriorityTag, Progress, Select, StatusBadge, Textarea, cx } from "@/components/ui";
import { ConfirmDelete, UniversityForm } from "@/components/forms";
import { TaskBoard } from "@/components/TaskBoard";
import { CalendarView } from "@/components/CalendarView";

const TABS = ["Overview", "Requirements", "Tasks", "Documents", "Deadlines", "Notes", "History"] as const;
type Tab = (typeof TABS)[number];

function Workspace() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { data, updateUniversity, deleteUniversity } = useStore();
  const [tab, setTab] = useState<Tab>("Overview");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const u = data.universities.find((x) => x.id === id);

  if (!u) {
    return (
      <Card>
        <Empty title="University not found" body="It may have been deleted." action={<Link href="/universities"><Button>Back to My Universities</Button></Link>} />
      </Card>
    );
  }
  const p = uniProgress(data, u.id);
  const history = data.activity.filter((a) => a.universityId === u.id);
  const closed = ["submitted", "interview", "offer", "rejected", "withdrawn"].includes(u.status);

  return (
    <>
      <Link href="/universities" className="mb-3 inline-flex items-center gap-1 text-[12px] text-muted hover:text-ink"><ChevronLeft size={13} /> My Universities</Link>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{u.name}</h1>
          <p className="mt-0.5 text-[13px] text-muted">{[u.course, u.country, u.platform].filter(Boolean).join(" · ") || "Add course, country and platform"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select aria-label="Application status" className="w-44" value={u.status} onChange={(e) => updateUniversity(u.id, { status: e.target.value as Status })}>
            {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </Select>
          <Button onClick={() => setEditing(true)}><Pencil size={13} /> Edit</Button>
          <Button variant="danger" aria-label="Delete university" onClick={() => setDeleting(true)}><Trash2 size={13} /></Button>
        </div>
      </div>

      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cx("-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-[13px] transition-colors",
              tab === t ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink")}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="divide-y divide-line">
            {[
              ["Status", <StatusBadge key="s" status={u.status} />],
              ["Priority", <PriorityTag key="p" priority={u.priority} />],
              ["Platform", u.platform || "Not set"],
              ["Deadline", u.deadline ? <span key="d" className="flex items-center gap-2">{fmtDate(u.deadline)}<Countdown date={u.deadline} completed={closed} /></span> : "Not set"],
              ["Tasks", <Progress key="t" done={p.done} total={p.total} />],
            ].map(([k, v], i) => (
              <div key={i} className="flex items-center justify-between px-4 py-2.5 text-[13px]"><span className="text-muted">{k}</span><span>{v}</span></div>
            ))}
          </Card>
          <Card>
            <div className="border-b border-line px-4 py-3 text-[13px] font-semibold">Next tasks</div>
            {data.tasks.filter((t) => t.universityId === u.id && t.status !== "done").slice(0, 4).length === 0 ? (
              <Empty title="No open tasks" body="Add tasks in the Tasks tab." />
            ) : (
              <ul className="divide-y divide-line">
                {data.tasks.filter((t) => t.universityId === u.id && t.status !== "done").slice(0, 4).map((t) => (
                  <li key={t.id} className="px-4 py-2.5 text-[13px]">{t.title}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
      {tab === "Requirements" && (
        <Card><Empty title="Requirements come in Phase 2" body="This tab will hold the requirements you enter for this university, with notes and official source links. Nothing is pre-filled, so nothing here can be wrong." /></Card>
      )}
      {tab === "Tasks" && <TaskBoard universityId={u.id} />}
      {tab === "Documents" && (
        <Card><Empty title="Document vault comes in Phase 2" body="Essays, transcripts and score reports will be tracked here per university." /></Card>
      )}
      {tab === "Deadlines" && <CalendarView universityId={u.id} />}
      {tab === "Notes" && (
        <Card className="p-4">
          <Textarea aria-label="Notes" className="min-h-[200px]" value={u.notes} onChange={(e) => updateUniversity(u.id, { notes: e.target.value })} placeholder="Notes on this university: why it fits, contacts, things to check on the official site." />
          <p className="mt-2 text-[11px] text-faint">Saved automatically.</p>
        </Card>
      )}
      {tab === "History" && (
        <Card>
          {history.length === 0 ? <Empty title="No history yet" body="Status changes and completed tasks appear here." /> : (
            <ul className="divide-y divide-line">
              {history.map((a) => (
                <li key={a.id} className="flex justify-between gap-3 px-4 py-2.5 text-[13px]"><span>{a.text}</span><span className="shrink-0 text-[11px] text-faint">{timeAgo(a.at)}</span></li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {editing && <UniversityForm initial={u} onClose={() => setEditing(false)} />}
      {deleting && (
        <ConfirmDelete title={`Delete ${u.name}?`} body="This also removes its tasks, deadlines and history. This cannot be undone."
          onConfirm={() => { deleteUniversity(u.id); router.push("/universities"); }} onClose={() => setDeleting(false)} />
      )}
    </>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Workspace /></Suspense>;
}
