"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  Activity, AppData, CalendarItem, Deadline, Profile, Status, Task, University,
} from "./types";
import { CLOSED_STATUSES, STATUS_LABEL } from "./types";
import { repo } from "./repo";
import { demoContent, emptyData, freshPreview, previewData, starterTasks } from "./seed";
import { today } from "./dates";

const uid = () => crypto.randomUUID();
const nowISO = () => new Date().toISOString();

type NewUni = Omit<University, "id" | "createdAt" | "demo">;
type NewTask = Omit<Task, "id" | "completedAt" | "demo">;
type NewDeadline = Omit<Deadline, "id" | "demo">;

interface Store {
  data: AppData;
  ready: boolean;
  error: string;
  hasDemo: boolean;
  /** True while showing the demo workspace because nothing is saved yet. */
  preview: boolean;
  addUniversity(u: NewUni): string;
  updateUniversity(id: string, patch: Partial<NewUni>): void;
  deleteUniversity(id: string): void;
  addTask(t: NewTask): void;
  updateTask(id: string, patch: Partial<NewTask>): void;
  deleteTask(id: string): void;
  toggleTask(id: string): void;
  addDeadline(d: NewDeadline): void;
  updateDeadline(id: string, patch: Partial<NewDeadline>): void;
  deleteDeadline(id: string): void;
  toggleDeadline(id: string): void;
  saveProfile(p: Partial<Profile>): void;
  completeOnboarding(p: Partial<Profile>, universityNames: string[], withDemo: boolean): void;
  loadDemo(): void;
  clearDemo(): void;
  resetAll(): void;
  replaceAll(d: AppData): void;
  reload(): void;
  calendarItems: CalendarItem[];
}

const Ctx = createContext<Store | null>(null);
export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

function log(text: string, kind: Activity["kind"], universityId?: string): Activity {
  return { id: uid(), at: nowISO(), text, kind, universityId };
}

function stripDemo(d: AppData): AppData {
  const gone = new Set(d.universities.filter((u) => u.demo).map((u) => u.id));
  return {
    ...d,
    universities: d.universities.filter((u) => !u.demo),
    tasks: d.tasks.filter((t) => !t.demo && !gone.has(t.universityId)),
    deadlines: d.deadlines.filter((x) => !x.demo && !gone.has(x.universityId)),
    activity: d.activity.filter((a) => !a.universityId || !gone.has(a.universityId)),
  };
}

const markReady = () => { document.documentElement.dataset.ready = "1"; };

export function StoreProvider({ children }: { children: ReactNode }) {
  // The first render (and the server HTML) shows the demo workspace so the pages are never blank.
  const [data, setData] = useState<AppData>(previewData);
  const [ready, setReady] = useState(true);
  const [fresh, setFresh] = useState(true);
  const preview = fresh && !data.profile.onboarded;
  const [error, setError] = useState("");
  const loaded = useRef(false);

  const reload = useCallback(() => {
    loaded.current = false;
    repo.load().then(
      (d) => {
        if (d.profile.onboarded || d.universities.length > 0) { setData(d); setFresh(false); }
        else { setData(freshPreview()); setFresh(true); }
        loaded.current = true; setReady(true); setError(""); markReady();
      },
      (e: Error) => { setError(e.message); setReady(true); markReady(); },
    );
  }, []);
  useEffect(() => { reload(); }, [reload]);

  // Persist after every change once the first load has finished.
  useEffect(() => {
    if (!loaded.current || preview) return;
    const t = setTimeout(() => {
      repo.save(data).then(() => setError(""), (e: Error) => setError(`Could not save: ${e.message}`));
    }, 250);
    return () => clearTimeout(t);
  }, [data, preview]);

  const mut = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);

  const store = useMemo<Store>(() => {
    const addUniversity: Store["addUniversity"] = (u) => {
      const id = uid();
      mut((d) => ({
        ...d,
        universities: [...d.universities, { ...u, id, createdAt: nowISO() }],
        activity: [log(`Added ${u.name}`, "university", id), ...d.activity].slice(0, 100),
      }));
      return id;
    };
    const updateUniversity: Store["updateUniversity"] = (id, patch) =>
      mut((d) => {
        const old = d.universities.find((x) => x.id === id);
        if (!old) return d;
        const extra: Activity[] = [];
        if (patch.status && patch.status !== old.status) {
          extra.push(log(`${old.name} moved to ${STATUS_LABEL[patch.status]}`, "status", id));
        }
        return {
          ...d,
          universities: d.universities.map((x) => (x.id === id ? { ...x, ...patch } : x)),
          activity: [...extra, ...d.activity].slice(0, 100),
        };
      });
    const deleteUniversity: Store["deleteUniversity"] = (id) =>
      mut((d) => ({
        ...d,
        universities: d.universities.filter((x) => x.id !== id),
        tasks: d.tasks.filter((x) => x.universityId !== id),
        deadlines: d.deadlines.filter((x) => x.universityId !== id),
        activity: d.activity.filter((x) => x.universityId !== id),
      }));
    const addTask: Store["addTask"] = (t) =>
      mut((d) => ({ ...d, tasks: [...d.tasks, { ...t, id: uid(), completedAt: t.status === "done" ? nowISO() : undefined }] }));
    const updateTask: Store["updateTask"] = (id, patch) =>
      mut((d) => ({
        ...d,
        tasks: d.tasks.map((x) => {
          if (x.id !== id) return x;
          const next = { ...x, ...patch };
          if (patch.status === "done" && x.status !== "done") next.completedAt = nowISO();
          if (patch.status && patch.status !== "done") next.completedAt = undefined;
          return next;
        }),
      }));
    const toggleTask: Store["toggleTask"] = (id) =>
      mut((d) => {
        const t = d.tasks.find((x) => x.id === id);
        if (!t) return d;
        const done = t.status !== "done";
        return {
          ...d,
          tasks: d.tasks.map((x) =>
            x.id === id ? { ...x, status: done ? "done" : "todo", completedAt: done ? nowISO() : undefined } : x),
          activity: done ? [log(`Completed "${t.title}"`, "task", t.universityId || undefined), ...d.activity].slice(0, 100) : d.activity,
        };
      });
    const deleteTask: Store["deleteTask"] = (id) => mut((d) => ({ ...d, tasks: d.tasks.filter((x) => x.id !== id) }));
    const addDeadline: Store["addDeadline"] = (x) => mut((d) => ({ ...d, deadlines: [...d.deadlines, { ...x, id: uid() }] }));
    const updateDeadline: Store["updateDeadline"] = (id, patch) =>
      mut((d) => ({ ...d, deadlines: d.deadlines.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
    const deleteDeadline: Store["deleteDeadline"] = (id) => mut((d) => ({ ...d, deadlines: d.deadlines.filter((x) => x.id !== id) }));
    const toggleDeadline: Store["toggleDeadline"] = (id) =>
      mut((d) => ({ ...d, deadlines: d.deadlines.map((x) => (x.id === id ? { ...x, completed: !x.completed } : x)) }));
    const saveProfile: Store["saveProfile"] = (p) => mut((d) => ({ ...d, profile: { ...d.profile, ...p } }));

    const completeOnboarding: Store["completeOnboarding"] = (p, names, withDemo) =>
      mut((d0) => {
        const d = stripDemo(d0);
        const country = p.countries?.length === 1 ? p.countries[0] : "";
        const unis: University[] = names.map((name) => ({
          id: uid(), name, country, course: p.majors ?? "", platform: "", deadline: "",
          status: "researching", priority: "medium", notes: "", createdAt: nowISO(),
        }));
        const tasks = unis.flatMap(starterTasks);
        const demo = withDemo ? demoContent() : { universities: [], tasks: [], deadlines: [] };
        return {
          ...d,
          profile: { ...d.profile, ...p, onboarded: true },
          universities: [...d.universities, ...unis, ...demo.universities],
          tasks: [...d.tasks, ...tasks, ...demo.tasks],
          deadlines: [...d.deadlines, ...demo.deadlines],
          activity: [...unis.map((u) => log(`Added ${u.name}`, "university", u.id)), ...d.activity].slice(0, 100),
        };
      });
    const loadDemo = () =>
      mut((d) => {
        if (d.universities.some((u) => u.demo)) return d;
        const demo = demoContent();
        return {
          ...d,
          profile: { ...d.profile, onboarded: true },
          universities: [...d.universities, ...demo.universities],
          tasks: [...d.tasks, ...demo.tasks],
          deadlines: [...d.deadlines, ...demo.deadlines],
        };
      });
    const clearDemo = () => mut((d) => ({ ...stripDemo(d), profile: { ...d.profile, onboarded: true } }));
    const resetAll = () => { setFresh(false); setData(emptyData()); };
    const replaceAll = (n: AppData) => setData(n);

    const calendarItems: CalendarItem[] = [
      ...data.universities
        .filter((u) => u.deadline)
        .map<CalendarItem>((u) => ({
          id: `uni-${u.id}`, title: "Application deadline", date: u.deadline, category: "application",
          universityId: u.id, completed: CLOSED_STATUSES.includes(u.status), derived: true, demo: u.demo,
        })),
      ...data.deadlines.map<CalendarItem>((x) => ({ ...x, derived: false })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    return {
      data, ready, error, preview, hasDemo: data.universities.some((u) => u.demo),
      addUniversity, updateUniversity, deleteUniversity,
      addTask, updateTask, deleteTask, toggleTask,
      addDeadline, updateDeadline, deleteDeadline, toggleDeadline,
      saveProfile, completeOnboarding, loadDemo, clearDemo, resetAll, replaceAll, reload, calendarItems,
    };
  }, [data, ready, error, preview, mut, reload]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function uniName(data: AppData, id: string): string {
  return data.universities.find((u) => u.id === id)?.name ?? "";
}
export function uniProgress(data: AppData, id: string): { done: number; total: number } {
  const t = data.tasks.filter((x) => x.universityId === id);
  return { done: t.filter((x) => x.status === "done").length, total: t.length };
}
export function isOpenTask(t: Task): boolean { return t.status !== "done"; }
export function todayISO(): string { return today(); }
export type { Status };
