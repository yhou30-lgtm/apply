"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  Activity, AppData, CalendarItem, Choice, Deadline, Doc, DocVersion, ListKey, Lists, Offer, Profile, ReqCell, Status, Task, University,
} from "./types";
import { CLOSED_STATUSES, DECISION_LABEL, STATUS_LABEL } from "./types";
import { deleteFile, setFileOwner } from "./files";
import { loadRow, localRepo, peekStamp, saveRow, supabaseRepo } from "./repo";
import { fetchMyProfile, listLinks, type Role } from "./roles";
import { supabase } from "./supabase";
import { uploadLocalFiles } from "./files";
import { demoContent, emptyData, emptyProfile, freshPreview, previewData, starterTasks } from "./seed";
import { today } from "./dates";

const uid = () => crypto.randomUUID();
const nowISO = () => new Date().toISOString();

type NewUni = Omit<University, "id" | "createdAt" | "demo">;
type NewTask = Omit<Task, "id" | "completedAt" | "demo">;
type NewDeadline = Omit<Deadline, "id" | "demo">;
type NewDoc = Omit<Doc, "id" | "createdAt" | "demo" | "versions">;
type NewVersion = Omit<DocVersion, "id" | "at">;
type NewOffer = Omit<Offer, "id" | "demo">;

interface Store {
  data: AppData;
  ready: boolean;
  error: string;
  hasDemo: boolean;
  /** True while showing the demo workspace because nothing is saved yet. */
  preview: boolean;
  /** Signed-in account, or null when working locally on this device. */
  user: { id: string; email: string } | null;
  /** Local workspace found on this device that the user can move to their new account. */
  pendingLocal: { universities: number; documents: number } | null;
  resolveLocal(choice: "upload_remove" | "upload_keep" | "fresh"): Promise<string>;
  signOut(): Promise<void>;
  /** "student" or "counsellor" once signed in; null when working locally. */
  role: Role | null;
  /** The signed-in student's own ID, like K7M2-9QXP. */
  studentCode: string;
  /** Set while a counsellor is working inside a connected student's workspace. */
  viewing: { id: string; name: string } | null;
  startViewing(id: string, name: string): void;
  stopViewing(): void;
  /** A short message when the other person's changes were loaded. */
  notice: string;
  clearNotice(): void;
  /** Counsellor requests waiting for this student's answer. */
  pendingRequests: number;
  refreshLinks(): void;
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
  upsertCell(rowId: string, universityId: string, patch: Partial<Pick<ReqCell, "value" | "note" | "source" | "done">>): void;
  addReqRow(label: string): void;
  renameReqRow(id: string, label: string): void;
  deleteReqRow(id: string): void;
  addDoc(d: NewDoc): string;
  updateDoc(id: string, patch: Partial<NewDoc>): void;
  deleteDoc(id: string): void;
  addVersion(docId: string, v: NewVersion): void;
  deleteVersion(docId: string, versionId: string): void;
  addOffer(o: NewOffer): void;
  updateOffer(id: string, patch: Partial<NewOffer>): void;
  deleteOffer(id: string): void;
  setChoice(id: string, choice: Choice): void;
  addItem<K extends ListKey>(key: K, item: Omit<Lists[K], "id">): string;
  updateItem<K extends ListKey>(key: K, id: string, patch: Partial<Omit<Lists[K], "id">>): void;
  deleteItem(key: ListKey, id: string): void;
  setGuideNote(country: string, text: string): void;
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
    requirementCells: d.requirementCells.filter((c) => !c.demo && !gone.has(c.universityId)),
    documents: d.documents.filter((x) => !x.demo).map((x) => ({ ...x, universityIds: x.universityIds.filter((i) => !gone.has(i)) })),
    offers: d.offers.filter((o) => !o.demo && !gone.has(o.universityId)),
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
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [pending, setPending] = useState<AppData | null>(null);
  const loaded = useRef(false);
  const [role, setRole] = useState<Role | null>(null);
  const [studentCode, setStudentCode] = useState("");
  const [viewing, setViewing] = useState<{ id: string; name: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [pendingRequests, setPendingRequests] = useState(0);
  const roleRef = useRef<Role | null>(null);
  const viewingRef = useRef<{ id: string; name: string } | null>(null);
  const stamp = useRef<string | null>(null); // version of the cloud row we last read or wrote
  const dirty = useRef(false); // true when the user changed something that is not saved yet
  const dataRef = useRef<AppData>(data);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const userRef = useRef<{ id: string; email: string } | null>(null);
  const token = useRef(0);

  const hasContent = (d: AppData) => d.profile.onboarded || d.universities.length > 0;
  const counsellorBlank = (): AppData => ({ ...emptyData(), profile: { ...emptyProfile, onboarded: true } });
  /** Whose cloud row we are working on: our own, or the student's while a counsellor is viewing. */
  const targetId = () => viewingRef.current?.id ?? userRef.current?.id ?? "";

  const refreshLinks = useCallback(() => {
    if (!userRef.current || roleRef.current !== "student") { setPendingRequests(0); return; }
    listLinks().then((l) => setPendingRequests(l.filter((x) => x.status === "pending").length), () => undefined);
  }, []);

  const reload = useCallback(() => {
    loaded.current = false;
    const mine = ++token.current;
    const uid = userRef.current?.id ?? null;
    (async () => {
      try {
        // 1. Who is this? (students and counsellors see different apps)
        let r: Role | null = null;
        if (uid) {
          const who = await fetchMyProfile(uid).catch(() => null);
          if (mine !== token.current) return;
          r = who?.role ?? "student";
          setStudentCode(who?.student_code ?? "");
        }
        roleRef.current = r; setRole(r);
        if (r !== "counsellor") { viewingRef.current = null; setViewing(null); }
        setFileOwner(viewingRef.current?.id ?? null);

        // 2. Load the workspace being worked on.
        if (r === "counsellor") {
          const v = viewingRef.current;
          if (v) {
            const row = await loadRow(v.id);
            if (mine !== token.current) return;
            stamp.current = row.stamp; dirty.current = false;
            setData(row.data);
          } else {
            stamp.current = null; dirty.current = false;
            setData(counsellorBlank());
          }
          setFresh(false); setPending(null);
        } else {
          let d: AppData; let st: string | null = null;
          if (uid) { const row = await loadRow(uid); d = row.data; st = row.stamp; } else d = await localRepo.load();
          if (mine !== token.current) return;
          let local: AppData | null = null;
          if (uid && !hasContent(d)) {
            // New account with an empty cloud workspace: offer to move this device's local workspace.
            const l = await localRepo.load().catch(() => null);
            if (l && hasContent(l)) local = l;
            if (mine !== token.current) return;
          }
          stamp.current = st; dirty.current = false;
          if (hasContent(d)) { setData(d); setFresh(false); setPending(null); }
          else { setData(freshPreview()); setFresh(true); setPending(local); }
        }
        loaded.current = true; setReady(true); setError(""); markReady();
        refreshLinks();
      } catch (e) {
        if (mine !== token.current) return;
        setError((e as Error).message); setReady(true); markReady();
      }
    })();
  }, [refreshLinks]);

  useEffect(() => {
    try { const v = sessionStorage.getItem("apply.viewing"); if (v) { viewingRef.current = JSON.parse(v); setViewing(viewingRef.current); } } catch { /* storage blocked */ }
    if (!supabase) { reload(); return; }
    const toUser = (u: { id: string; email?: string } | undefined | null) => (u ? { id: u.id, email: u.email ?? "" } : null);
    supabase.auth.getSession().then(({ data: s }) => {
      userRef.current = toUser(s.session?.user); setUser(userRef.current); reload();
    }, () => reload());
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if ((s?.user.id ?? null) === (userRef.current?.id ?? null)) return;
      userRef.current = toUser(s?.user); setUser(userRef.current);
      viewingRef.current = null; setViewing(null); try { sessionStorage.removeItem("apply.viewing"); } catch { /* storage blocked */ }
      reload();
    });
    return () => sub.subscription.unsubscribe();
  }, [reload]);

  useEffect(() => { dataRef.current = data; }, [data]);

  // Persist after the user changes something. Saves run one at a time.
  useEffect(() => {
    if (!loaded.current || preview || !dirty.current) return;
    if (roleRef.current === "counsellor" && !viewingRef.current) return;
    const who = userRef.current?.id ?? "";
    const t = setTimeout(() => {
      chain.current = chain.current.then(async () => {
        // Never write if the account changed or a reload started since this change was made.
        if (!loaded.current || (userRef.current?.id ?? "") !== who || !dirty.current) return;
        dirty.current = false;
        const snapshot = dataRef.current;
        try {
          if (!who) { await localRepo.save(snapshot); setError(""); return; }
          const target = targetId();
          const res = await saveRow(target, snapshot, stamp.current);
          if (res.ok) { stamp.current = res.stamp; setError(""); return; }
          // Someone else saved first. Take their version instead of overwriting it.
          const row = await loadRow(target);
          stamp.current = row.stamp; dirty.current = false; setData(row.data);
          setNotice(viewingRef.current ? "The student changed this workspace at the same moment. Their latest version was loaded, so please redo your last change." : "Your counsellor changed this workspace at the same moment. Their latest version was loaded, so please redo your last change.");
        } catch (e) {
          dirty.current = true;
          setError(`Could not save: ${(e as Error).message}`);
        }
      });
    }, 250);
    return () => clearTimeout(t);
  }, [data, preview]);

  // Pick up changes made by the other person (counsellor or student) while this page is open.
  useEffect(() => {
    const id = setInterval(async () => {
      if (document.hidden || !loaded.current || dirty.current || !userRef.current) return;
      if (roleRef.current === "counsellor" && !viewingRef.current) return;
      const target = targetId();
      try {
        const s = await peekStamp(target);
        if (s === stamp.current || dirty.current || target !== targetId()) return;
        const row = await loadRow(target);
        if (dirty.current) return;
        stamp.current = row.stamp; setData(row.data);
        setNotice(viewingRef.current ? "The student made changes. This page is now up to date." : "Your counsellor made changes. This page is now up to date.");
      } catch { /* try again next time */ }
    }, 15000);
    const links = setInterval(refreshLinks, 60000);
    return () => { clearInterval(id); clearInterval(links); };
  }, [refreshLinks]);

  const mut = useCallback((fn: (d: AppData) => AppData) => { dirty.current = true; setData((d) => fn(d)); }, []);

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
        requirementCells: d.requirementCells.filter((c) => c.universityId !== id),
        documents: d.documents.map((x) => ({ ...x, universityIds: x.universityIds.filter((i) => i !== id) })),
        offers: d.offers.filter((o) => o.universityId !== id),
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
          id: uid(), name, country, course: "", platform: "", deadline: "",
          status: "researching", priority: "medium", notes: "", createdAt: nowISO(),
        }));
        const tasks = unis.flatMap(starterTasks);
        const demo = withDemo ? demoContent() : { universities: [], tasks: [], deadlines: [], requirementCells: [], documents: [], offers: [] };
        return {
          ...d,
          profile: { ...d.profile, ...p, onboarded: true },
          universities: [...d.universities, ...unis, ...demo.universities],
          tasks: [...d.tasks, ...tasks, ...demo.tasks],
          deadlines: [...d.deadlines, ...demo.deadlines],
          requirementCells: [...d.requirementCells, ...demo.requirementCells],
          documents: [...d.documents, ...demo.documents],
          offers: [...d.offers, ...demo.offers],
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
          requirementCells: [...d.requirementCells, ...demo.requirementCells],
          documents: [...d.documents, ...demo.documents],
          offers: [...d.offers, ...demo.offers],
        };
      });
    const clearDemo = () => mut((d) => ({ ...stripDemo(d), profile: { ...d.profile, onboarded: true } }));
    const upsertCell: Store["upsertCell"] = (rowId, universityId, patch) =>
      mut((d) => {
        const ex = d.requirementCells.find((c) => c.rowId === rowId && c.universityId === universityId);
        if (ex) return { ...d, requirementCells: d.requirementCells.map((c) => (c === ex ? { ...c, ...patch, demo: undefined } : c)) };
        const fresh: ReqCell = { id: uid(), rowId, universityId, value: "", note: "", source: "", done: false, ...patch };
        return { ...d, requirementCells: [...d.requirementCells, fresh] };
      });
    const addReqRow: Store["addReqRow"] = (label) =>
      mut((d) => ({ ...d, requirementRows: [...d.requirementRows, { id: uid(), label, custom: true }] }));
    const renameReqRow: Store["renameReqRow"] = (id, label) =>
      mut((d) => ({ ...d, requirementRows: d.requirementRows.map((r) => (r.id === id ? { ...r, label } : r)) }));
    const deleteReqRow: Store["deleteReqRow"] = (id) =>
      mut((d) => ({ ...d, requirementRows: d.requirementRows.filter((r) => r.id !== id), requirementCells: d.requirementCells.filter((c) => c.rowId !== id) }));

    const addDoc: Store["addDoc"] = (x) => {
      const id = uid();
      mut((d) => ({ ...d, documents: [...d.documents, { ...x, id, versions: [], createdAt: nowISO() }] }));
      return id;
    };
    const updateDoc: Store["updateDoc"] = (id, patch) =>
      mut((d) => ({ ...d, documents: d.documents.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
    const deleteDoc: Store["deleteDoc"] = (id) => {
      data.documents.find((x) => x.id === id)?.versions.forEach((v) => v.fileId && deleteFile(v.fileId));
      mut((d) => ({ ...d, documents: d.documents.filter((x) => x.id !== id) }));
    };
    const addVersion: Store["addVersion"] = (docId, v) =>
      mut((d) => ({ ...d, documents: d.documents.map((x) => (x.id === docId ? { ...x, versions: [...x.versions, { ...v, id: uid(), at: nowISO() }] } : x)) }));
    const deleteVersion: Store["deleteVersion"] = (docId, versionId) => {
      const v = data.documents.find((x) => x.id === docId)?.versions.find((y) => y.id === versionId);
      if (v?.fileId) deleteFile(v.fileId);
      mut((d) => ({ ...d, documents: d.documents.map((x) => (x.id === docId ? { ...x, versions: x.versions.filter((y) => y.id !== versionId) } : x)) }));
    };

    const addOffer: Store["addOffer"] = (o) =>
      mut((d) => ({
        ...d,
        offers: [...d.offers, { ...o, id: uid() }],
        activity: [log(`${DECISION_LABEL[o.status]}: ${d.universities.find((u) => u.id === o.universityId)?.name ?? "university"}`, "status", o.universityId), ...d.activity].slice(0, 100),
      }));
    const updateOffer: Store["updateOffer"] = (id, patch) =>
      mut((d) => {
        const old = d.offers.find((o) => o.id === id);
        if (!old) return d;
        const extra = patch.status && patch.status !== old.status
          ? [log(`${DECISION_LABEL[patch.status]}: ${d.universities.find((u) => u.id === old.universityId)?.name ?? "university"}`, "status", old.universityId)] : [];
        return { ...d, offers: d.offers.map((o) => (o.id === id ? { ...o, ...patch } : o)), activity: [...extra, ...d.activity].slice(0, 100) };
      });
    const deleteOffer: Store["deleteOffer"] = (id) => mut((d) => ({ ...d, offers: d.offers.filter((o) => o.id !== id) }));
    const setChoice: Store["setChoice"] = (id, choice) =>
      mut((d) => ({ ...d, offers: d.offers.map((o) => (o.id === id ? { ...o, choice } : choice && o.choice === choice ? { ...o, choice: "" } : o)) }));

    // Shared by essays, activities, recommendations, scores, explorer entries and research notes.
    const addItem: Store["addItem"] = (key, item) => {
      const id = uid();
      const extra = key === "notes" ? { updatedAt: nowISO() } : {};
      mut((d) => ({ ...d, [key]: [...(d[key] as { id: string }[]), { ...item, ...extra, id }] }));
      return id;
    };
    const updateItem: Store["updateItem"] = (key, id, patch) => {
      const extra = key === "notes" ? { updatedAt: nowISO() } : {};
      mut((d) => ({ ...d, [key]: (d[key] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...patch, ...extra } : x)) }));
    };
    const deleteItem: Store["deleteItem"] = (key, id) =>
      mut((d) => ({ ...d, [key]: (d[key] as { id: string }[]).filter((x) => x.id !== id) }));
    const setGuideNote: Store["setGuideNote"] = (country, text) =>
      mut((d) => ({ ...d, guideNotes: { ...d.guideNotes, [country]: text } }));

    const resolveLocal: Store["resolveLocal"] = async (choice) => {
      if (choice === "fresh") { setPending(null); return ""; }
      if (!pending) return "";
      try {
        await supabaseRepo.save(pending);
        stamp.current = (await loadRow(userRef.current!.id)).stamp;
        const ids = pending.documents.flatMap((d) => d.versions.map((v) => v.fileId).filter(Boolean) as string[]);
        const failed = await uploadLocalFiles(ids, choice === "upload_remove");
        if (failed.length) {
          // Keep the local copy so nothing is lost; the data itself is already in the account.
          setData(pending); setFresh(false); setPending(null);
          return `Your data was uploaded, but ${failed.length} file(s) could not be uploaded. They are still on this device.`;
        }
        if (choice === "upload_remove") { try { localStorage.removeItem("apply.v1"); } catch { /* storage blocked */ } }
        setData(pending); setFresh(false); setPending(null);
        return "";
      } catch (e) {
        return `Upload failed: ${(e as Error).message}`;
      }
    };
    const signOut = async () => { await supabase?.auth.signOut(); };
    const resetAll = () => {
      data.documents.forEach((d) => d.versions.forEach((v) => v.fileId && deleteFile(v.fileId)));
      setFresh(false); dirty.current = true; setData(emptyData());
    };
    const replaceAll = (n: AppData) => { dirty.current = true; setData(n); };
    const startViewing: Store["startViewing"] = (id, name) => {
      viewingRef.current = { id, name }; setViewing({ id, name });
      try { sessionStorage.setItem("apply.viewing", JSON.stringify({ id, name })); } catch { /* storage blocked */ }
      reload();
    };
    const stopViewing: Store["stopViewing"] = () => {
      viewingRef.current = null; setViewing(null); setNotice("");
      try { sessionStorage.removeItem("apply.viewing"); } catch { /* storage blocked */ }
      reload();
    };

    const calendarItems: CalendarItem[] = [
      ...data.universities
        .filter((u) => u.deadline)
        .map<CalendarItem>((u) => ({
          id: `uni-${u.id}`, title: "Application deadline", date: u.deadline, category: "application",
          universityId: u.id, completed: CLOSED_STATUSES.includes(u.status), derived: true, demo: u.demo,
        })),
      ...data.offers
        .filter((o) => o.responseDeadline)
        .map<CalendarItem>((o) => ({
          id: `offer-${o.id}`, title: "Respond to offer", date: o.responseDeadline, category: "other",
          universityId: o.universityId, completed: o.choice !== "" || ["rejected", "withdrawn"].includes(o.status), derived: true, demo: o.demo,
        })),
      ...data.deadlines.map<CalendarItem>((x) => ({ ...x, derived: false })),
    ].sort((a, b) => a.date.localeCompare(b.date));

    return {
      data, ready, error, preview, user, resolveLocal, signOut,
      role, studentCode, viewing, startViewing, stopViewing, notice, clearNotice: () => setNotice(""), pendingRequests, refreshLinks,
      pendingLocal: pending ? { universities: pending.universities.length, documents: pending.documents.length } : null,
      hasDemo: data.universities.some((u) => u.demo),
      addUniversity, updateUniversity, deleteUniversity,
      addTask, updateTask, deleteTask, toggleTask,
      addDeadline, updateDeadline, deleteDeadline, toggleDeadline,
      saveProfile, completeOnboarding, loadDemo, clearDemo, resetAll, replaceAll, reload, calendarItems,
      upsertCell, addReqRow, renameReqRow, deleteReqRow, addDoc, updateDoc, deleteDoc, addVersion, deleteVersion,
      addOffer, updateOffer, deleteOffer, setChoice, addItem, updateItem, deleteItem, setGuideNote,
    };
  }, [data, ready, error, preview, user, pending, mut, reload, role, studentCode, viewing, notice, pendingRequests, refreshLinks]);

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
