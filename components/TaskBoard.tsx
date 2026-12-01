"use client";
import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useStore, uniName } from "@/lib/store";
import type { Priority, Task, TaskCategory, TaskStatus } from "@/lib/types";
import { TASK_CATEGORY_LABEL, TASK_STATUS_LABEL } from "@/lib/types";
import { fmtShort, urgency } from "@/lib/dates";
import { Button, Card, Check_, Countdown, Empty, Pill, PriorityTag, Segmented, Select, cx, urgencyText } from "./ui";
import { ConfirmDelete, TaskForm } from "./forms";

const PRIO = { high: 0, medium: 1, low: 2 } as const;
const COLS: TaskStatus[] = ["todo", "in_progress", "done"];

export function TaskBoard({ universityId }: { universityId?: string }) {
  const { data, toggleTask, updateTask, deleteTask } = useStore();
  const [view, setView] = useState<"list" | "kanban">("list");
  const [uni, setUni] = useState("");
  const [prio, setPrio] = useState<"" | Priority>("");
  const [cat, setCat] = useState<"" | TaskCategory>("");
  const [st, setSt] = useState<"" | TaskStatus>("");
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [dragId, setDragId] = useState("");

  const scope = universityId ?? uni;
  const tasks = useMemo(
    () =>
      data.tasks
        .filter((t) => (!scope || t.universityId === scope) && (!prio || t.priority === prio) && (!cat || t.category === cat) && (!st || t.status === st))
        .sort((a, b) => {
          if ((a.status === "done") !== (b.status === "done")) return a.status === "done" ? 1 : -1;
          return (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || PRIO[a.priority] - PRIO[b.priority];
        }),
    [data.tasks, scope, prio, cat, st],
  );
  const filtered = Boolean(uni || prio || cat || st);

  const row = (t: Task) => {
    const done = t.status === "done";
    const u = urgency(t.dueDate, done);
    return (
      <li key={t.id} className="group flex items-start gap-3 px-4 py-2.5 hover:bg-subtle/50">
        <div className="pt-0.5"><Check_ checked={done} onChange={() => toggleTask(t.id)} label={`Mark ${t.title} ${done ? "not done" : "done"}`} /></div>
        <div className="min-w-0 flex-1">
          <p className={cx("text-[13px]", done && "text-faint line-through")}>{t.title}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            {!universityId && t.universityId && <span className="text-[12px] text-muted">{uniName(data, t.universityId)}</span>}
            <Pill>{TASK_CATEGORY_LABEL[t.category]}</Pill>
            <PriorityTag priority={t.priority} />
            {t.status === "in_progress" && <Pill>In progress</Pill>}
            {t.dueDate && <span className={cx("text-[12px] tabular-nums", urgencyText[u])}>{fmtShort(t.dueDate)}</span>}
          </div>
          {t.description && <p className="mt-1 text-[12px] text-muted">{t.description}</p>}
        </div>
        {t.dueDate && !done && <Countdown date={t.dueDate} />}
        <div className="flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
          <button aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-ink"><Pencil size={13} /></button>
          <button aria-label={`Delete ${t.title}`} onClick={() => setDeleting(t)} className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={13} /></button>
        </div>
      </li>
    );
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented value={view} onChange={setView} options={[{ value: "list", label: "List" }, { value: "kanban", label: "Kanban" }]} />
        {!universityId && (
          <Select aria-label="Filter by university" className="w-44" value={uni} onChange={(e) => setUni(e.target.value)}>
            <option value="">All universities</option>
            {data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        )}
        <Select aria-label="Filter by category" className="w-44" value={cat} onChange={(e) => setCat(e.target.value as TaskCategory | "")}>
          <option value="">All categories</option>
          {(Object.keys(TASK_CATEGORY_LABEL) as TaskCategory[]).map((c) => <option key={c} value={c}>{TASK_CATEGORY_LABEL[c]}</option>)}
        </Select>
        <Select aria-label="Filter by priority" className="w-36" value={prio} onChange={(e) => setPrio(e.target.value as Priority | "")}>
          <option value="">All priorities</option>
          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </Select>
        <Select aria-label="Filter by status" className="w-36" value={st} onChange={(e) => setSt(e.target.value as TaskStatus | "")}>
          <option value="">All statuses</option>
          {COLS.map((c) => <option key={c} value={c}>{TASK_STATUS_LABEL[c]}</option>)}
        </Select>
        <Button variant="primary" className="ml-auto" onClick={() => setEditing("new")}><Plus size={14} /> New task</Button>
      </div>

      {view === "list" ? (
        <Card>
          {tasks.length === 0 ? (
            <Empty
              title={filtered ? "No matching tasks" : "No tasks yet"}
              body={filtered ? "Try clearing a filter." : "Break each application into small tasks so nothing slips."}
              action={filtered ? <Button onClick={() => { setUni(""); setPrio(""); setCat(""); setSt(""); }}>Clear filters</Button> : <Button variant="primary" onClick={() => setEditing("new")}><Plus size={14} /> New task</Button>}
            />
          ) : <ul className="divide-y divide-line">{tasks.map(row)}</ul>}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {COLS.map((col) => {
            const items = tasks.filter((t) => t.status === col);
            return (
              <div key={col} className="rounded-lg border border-line bg-subtle/60 p-2"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (dragId) updateTask(dragId, { status: col }); setDragId(""); }}>
                <div className="flex items-center justify-between px-2 py-1.5">
                  <h3 className="text-[12px] font-semibold text-ink">{TASK_STATUS_LABEL[col]}</h3>
                  <span className="text-[11px] text-faint">{items.length}</span>
                </div>
                <ul className="min-h-[60px] space-y-2">
                  {items.map((t) => (
                    <li key={t.id} draggable onDragStart={() => setDragId(t.id)} onDragEnd={() => setDragId("")}
                      className="cursor-grab rounded-md border border-line bg-surface p-2.5 shadow-card active:cursor-grabbing">
                      <button className="block w-full text-left" onClick={() => setEditing(t)}>
                        <span className={cx("block text-[13px]", col === "done" && "text-faint line-through")}>{t.title}</span>
                      </button>
                      {!universityId && t.universityId && <p className="mt-1 truncate text-[12px] text-muted">{uniName(data, t.universityId)}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <PriorityTag priority={t.priority} />
                        {t.dueDate && col !== "done" && <Countdown date={t.dueDate} />}
                      </div>
                      <Select aria-label={`Move ${t.title}`} className="mt-2 h-7 text-[12px] md:hidden" value={t.status} onChange={(e) => updateTask(t.id, { status: e.target.value as TaskStatus })}>
                        {COLS.map((c) => <option key={c} value={c}>{TASK_STATUS_LABEL[c]}</option>)}
                      </Select>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {editing && <TaskForm initial={editing === "new" ? undefined : editing} universityId={universityId} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDelete title="Delete task?" body={`"${deleting.title}" will be removed.`} onConfirm={() => deleteTask(deleting.id)} onClose={() => setDeleting(null)} />}
    </>
  );
}
