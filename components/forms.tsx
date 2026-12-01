"use client";
import { useState } from "react";
import type { CalendarItem, Deadline, DeadlineCategory, Priority, Status, Task, TaskCategory, TaskStatus, University } from "@/lib/types";
import {
  COUNTRIES, DEADLINE_CATEGORY_LABEL, PLATFORMS, PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER,
  TASK_CATEGORY_LABEL, TASK_STATUS_LABEL,
} from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button, Field, Input, Modal, Select, Textarea } from "./ui";

const entries = <T extends string>(o: Record<T, string>) => Object.entries(o) as [T, string][];

export function UniversityForm({ initial, onClose, onSaved }: { initial?: University; onClose: () => void; onSaved?: (id: string) => void }) {
  const { addUniversity, updateUniversity } = useStore();
  const [f, setF] = useState({
    name: initial?.name ?? "", country: initial?.country ?? "", course: initial?.course ?? "",
    platform: initial?.platform ?? "", deadline: initial?.deadline ?? "",
    status: (initial?.status ?? "researching") as Status, priority: (initial?.priority ?? "medium") as Priority,
    notes: initial?.notes ?? "",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return;
    const clean = { ...f, name: f.name.trim() };
    if (initial) { updateUniversity(initial.id, clean); onSaved?.(initial.id); }
    else { const id = addUniversity(clean); onSaved?.(id); }
    onClose();
  };
  return (
    <Modal title={initial ? "Edit university" : "Add university"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-3">
        <Field label="University name"><Input autoFocus required value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. University of Edinburgh" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Country">
            <Select value={f.country} onChange={(e) => set("country", e.target.value)}>
              <option value="">Select</option>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Course / major"><Input value={f.course} onChange={(e) => set("course", e.target.value)} placeholder="e.g. Economics" /></Field>
          <Field label="Application platform">
            <Select value={f.platform} onChange={(e) => set("platform", e.target.value)}>
              <option value="">Select</option>
              {PLATFORMS.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Application deadline" hint="Copy it from the official site."><Input type="date" value={f.deadline} onChange={(e) => set("deadline", e.target.value)} /></Field>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => set("status", e.target.value as Status)}>
              {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </Select>
          </Field>
          <Field label="Priority">
            <Select value={f.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
              {entries(PRIORITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Notes"><Textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{initial ? "Save changes" : "Add university"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function TaskForm({ initial, universityId, onClose }: { initial?: Task; universityId?: string; onClose: () => void }) {
  const { data, addTask, updateTask } = useStore();
  const [f, setF] = useState({
    title: initial?.title ?? "", description: initial?.description ?? "",
    universityId: initial?.universityId ?? universityId ?? "",
    category: (initial?.category ?? "other") as TaskCategory, dueDate: initial?.dueDate ?? "",
    priority: (initial?.priority ?? "medium") as Priority, status: (initial?.status ?? "todo") as TaskStatus,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return;
    const clean = { ...f, title: f.title.trim() };
    if (initial) updateTask(initial.id, clean); else addTask(clean);
    onClose();
  };
  return (
    <Modal title={initial ? "Edit task" : "New task"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Title"><Input autoFocus required value={f.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Description"><Textarea value={f.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="University">
            <Select value={f.universityId} onChange={(e) => set("universityId", e.target.value)}>
              <option value="">General (no university)</option>
              {data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
          <Field label="Category">
            <Select value={f.category} onChange={(e) => set("category", e.target.value as TaskCategory)}>
              {entries(TASK_CATEGORY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Due date"><Input type="date" value={f.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></Field>
          <Field label="Priority">
            <Select value={f.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
              {entries(PRIORITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => set("status", e.target.value as TaskStatus)}>
              {entries(TASK_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{initial ? "Save changes" : "Create task"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function DeadlineForm({ initial, defaultDate, universityId, onClose }: { initial?: Deadline; defaultDate?: string; universityId?: string; onClose: () => void }) {
  const { data, addDeadline, updateDeadline } = useStore();
  const [f, setF] = useState({
    title: initial?.title ?? "", date: initial?.date ?? defaultDate ?? "",
    category: (initial?.category ?? "other") as DeadlineCategory,
    universityId: initial?.universityId ?? universityId ?? "", completed: initial?.completed ?? false,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.date) return;
    const clean = { ...f, title: f.title.trim() };
    if (initial) updateDeadline(initial.id, clean); else addDeadline(clean);
    onClose();
  };
  return (
    <Modal title={initial ? "Edit deadline" : "New deadline"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Title"><Input autoFocus required value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Teacher recommendation due" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date"><Input required type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="Category">
            <Select value={f.category} onChange={(e) => set("category", e.target.value as DeadlineCategory)}>
              {entries(DEADLINE_CATEGORY_LABEL).filter(([v]) => v !== "application").map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              <option value="application">Application</option>
            </Select>
          </Field>
        </div>
        <Field label="University">
          <Select value={f.universityId} onChange={(e) => set("universityId", e.target.value)}>
            <option value="">Not linked</option>
            {data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{initial ? "Save changes" : "Add deadline"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function ConfirmDelete({ title, body, onConfirm, onClose }: { title: string; body: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-[13px] text-muted">{body}</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Delete</Button>
      </div>
    </Modal>
  );
}

export type { CalendarItem };
