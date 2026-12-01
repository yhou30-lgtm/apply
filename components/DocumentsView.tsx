"use client";
import { useMemo, useRef, useState } from "react";
import { Download, Paperclip, Plus, Search, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Doc, DocCategory, DocStatus } from "@/lib/types";
import { DOC_CATEGORY_LABEL, DOC_STATUS_LABEL } from "@/lib/types";
import { MAX_FILE_BYTES, getFile, putFile } from "@/lib/files";
import { fmtShort } from "@/lib/dates";
import { Button, Card, Empty, Field, Input, Modal, Pill, Select, Textarea, cx } from "./ui";
import { ConfirmDelete } from "./forms";

const statusTone: Record<DocStatus, string> = {
  not_started: "bg-subtle text-muted", drafting: "bg-accent-soft text-accent-ink",
  ready: "bg-ok-soft text-ok", submitted: "bg-ink text-white",
};
const fmtSize = (n = 0) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const cats = Object.keys(DOC_CATEGORY_LABEL) as DocCategory[];
const stats = Object.keys(DOC_STATUS_LABEL) as DocStatus[];

export function DocumentsView({ universityId }: { universityId?: string }) {
  const { data, user } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"" | DocCategory>("");
  const [st, setSt] = useState<"" | DocStatus>("");
  const [uni, setUni] = useState("");
  const [open, setOpen] = useState<Doc | "new" | null>(null);

  const scope = universityId ?? uni;
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.documents
      .filter((d) => (!scope || d.universityIds.includes(scope)) && (!cat || d.category === cat) && (!st || d.status === st))
      .filter((d) => !s || d.title.toLowerCase().includes(s) || d.description.toLowerCase().includes(s))
      .sort((a, b) => cats.indexOf(a.category) - cats.indexOf(b.category) || a.title.localeCompare(b.title));
  }, [data.documents, scope, cat, st, q]);
  const filtered = Boolean(q || cat || st || uni);
  const current = open && open !== "new" ? data.documents.find((d) => d.id === open.id) : undefined;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] sm:w-56">
          <Search size={14} className="absolute left-2.5 top-2.5 text-faint" />
          <Input aria-label="Search documents" className="pl-8" placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select aria-label="Filter by category" className="w-48" value={cat} onChange={(e) => setCat(e.target.value as DocCategory | "")}>
          <option value="">All categories</option>{cats.map((c) => <option key={c} value={c}>{DOC_CATEGORY_LABEL[c]}</option>)}
        </Select>
        <Select aria-label="Filter by status" className="w-36" value={st} onChange={(e) => setSt(e.target.value as DocStatus | "")}>
          <option value="">All statuses</option>{stats.map((c) => <option key={c} value={c}>{DOC_STATUS_LABEL[c]}</option>)}
        </Select>
        {!universityId && (
          <Select aria-label="Filter by university" className="w-44" value={uni} onChange={(e) => setUni(e.target.value)}>
            <option value="">All universities</option>{data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
        )}
        <Button variant="primary" className="ml-auto" onClick={() => setOpen("new")}><Plus size={14} /> New document</Button>
      </div>

      <Card>
        {list.length === 0 ? (
          <Empty
            title={filtered ? "No matching documents" : "No documents yet"}
            body={filtered ? "Try clearing a filter." : "Add each document you need (essays, transcripts, score reports, letters) and track its status and versions."}
            action={filtered
              ? <Button onClick={() => { setQ(""); setCat(""); setSt(""); setUni(""); }}>Clear filters</Button>
              : <Button variant="primary" onClick={() => setOpen("new")}><Plus size={14} /> New document</Button>}
          />
        ) : (
          <ul className="divide-y divide-line">
            {list.map((d) => {
              const last = d.versions[d.versions.length - 1];
              const req = d.universityIds.map((id) => data.universities.find((u) => u.id === id)?.name).filter(Boolean) as string[];
              return (
                <li key={d.id}>
                  <button onClick={() => setOpen(d)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 text-left hover:bg-subtle/50">
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="truncate text-[13px] font-medium">{d.title}{d.demo && <span className="ml-2 rounded bg-warn-soft px-1 text-[10px] font-normal text-warn">Demo</span>}</p>
                      <p className="text-[12px] text-muted">{DOC_CATEGORY_LABEL[d.category]}</p>
                    </div>
                    <span className={cx("rounded px-1.5 py-0.5 text-[11px] font-medium", statusTone[d.status])}>{DOC_STATUS_LABEL[d.status]}</span>
                    <span className="w-40 text-[12px] text-muted">
                      {d.versions.length ? `${d.versions.length} version${d.versions.length > 1 ? "s" : ""}, latest ${last.label}` : "No versions"}
                    </span>
                    <span className="flex min-w-[8rem] flex-1 basis-48 flex-wrap gap-1">
                      {universityId ? null : req.length ? req.slice(0, 3).map((n) => <Pill key={n}>{n}</Pill>) : <span className="text-[12px] text-faint">Not linked to a university</span>}
                      {!universityId && req.length > 3 && <Pill>+{req.length - 3}</Pill>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <p className="mt-3 text-[11px] text-faint">{user ? "Uploaded files are stored privately in your account." : "Uploaded files are stored in this browser only. Sign in to store them in your account instead."}</p>

      {open && <DocModal doc={current} defaultUni={universityId} onClose={() => setOpen(null)} />}
    </>
  );
}

function DocModal({ doc, defaultUni, onClose }: { doc?: Doc; defaultUni?: string; onClose: () => void }) {
  const { data, preview, addDoc, updateDoc, deleteDoc, addVersion, deleteVersion } = useStore();
  const [f, setF] = useState({
    title: doc?.title ?? "", category: (doc?.category ?? "other") as DocCategory, status: (doc?.status ?? "not_started") as DocStatus,
    description: doc?.description ?? "", notes: doc?.notes ?? "", universityIds: doc?.universityIds ?? (defaultUni ? [defaultUni] : []),
  });
  const [newId, setNewId] = useState("");
  const [del, setDel] = useState(false);
  const [vLabel, setVLabel] = useState("");
  const [vNote, setVNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const id = doc?.id ?? newId;
  const live = data.documents.find((d) => d.id === id);

  const saveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return;
    const clean = { ...f, title: f.title.trim() };
    if (doc) { updateDoc(doc.id, clean); onClose(); }
    else setNewId(addDoc(clean)); // keep open so versions can be added next
  };
  const toggleUni = (uid: string) =>
    setF((p) => ({ ...p, universityIds: p.universityIds.includes(uid) ? p.universityIds.filter((x) => x !== uid) : [...p.universityIds, uid] }));

  const submitVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const picked = file.current?.files?.[0];
      const n = (live?.versions.length ?? 0) + 1;
      const label = vLabel.trim() || `Version ${n}`;
      if (picked) {
        if (picked.size > MAX_FILE_BYTES) throw new Error(`That file is ${fmtSize(picked.size)}. The limit is 25 MB.`);
        const fileId = crypto.randomUUID();
        await putFile(fileId, picked);
        addVersion(id, { label, note: vNote.trim(), fileId, fileName: picked.name, size: picked.size });
      } else {
        addVersion(id, { label, note: vNote.trim() });
      }
      setVLabel(""); setVNote(""); if (file.current) file.current.value = "";
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const download = async (fileId: string, name: string) => {
    setErr("");
    try {
      const blob = await getFile(fileId);
      if (!blob) throw new Error("This file is not in this browser's storage. It may have been uploaded on another device or cleared.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (x) {
      setErr((x as Error).message);
    }
  };

  return (
    <Modal title={doc ? "Document" : id ? "Document created" : "New document"} onClose={onClose} wide>
      <form onSubmit={saveInfo} className="space-y-3">
        <Field label="Title"><Input autoFocus required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Personal statement" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Category">
            <Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as DocCategory })}>{cats.map((c) => <option key={c} value={c}>{DOC_CATEGORY_LABEL[c]}</option>)}</Select>
          </Field>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as DocStatus })}>{stats.map((c) => <option key={c} value={c}>{DOC_STATUS_LABEL[c]}</option>)}</Select>
          </Field>
        </div>
        <Field label="Description"><Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <div>
          <span className="mb-1 block text-[12px] font-medium text-muted">Required by</span>
          {data.universities.length === 0 ? <p className="text-[12px] text-faint">Add universities to link this document.</p> : (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
              {data.universities.map((u) => (
                <label key={u.id} className="flex items-center gap-1.5"><input type="checkbox" checked={f.universityIds.includes(u.id)} onChange={() => toggleUni(u.id)} />{u.name}</label>
              ))}
            </div>
          )}
        </div>
        <Field label="Notes"><Textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} className="min-h-[60px]" /></Field>
        <div className="flex justify-between pt-1">
          {doc ? <Button type="button" variant="danger" onClick={() => setDel(true)}><Trash2 size={13} /> Delete</Button> : <span />}
          <div className="flex gap-2">
            <Button type="button" onClick={onClose}>{id && !doc ? "Done" : "Cancel"}</Button>
            {(!id || doc) && <Button type="submit" variant="primary">{doc ? "Save changes" : "Create document"}</Button>}
          </div>
        </div>
      </form>

      {id && live && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="mb-2 text-[13px] font-semibold">Versions</h3>
          {live.versions.length === 0 ? <p className="mb-3 text-[12px] text-faint">No versions yet. Add draft 1 below.</p> : (
            <ul className="mb-3 divide-y divide-line rounded-md border border-line">
              {[...live.versions].reverse().map((v) => (
                <li key={v.id} className="flex items-center gap-3 px-3 py-2 text-[13px]">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{v.label} <span className="font-normal text-faint">{fmtShort(v.at.slice(0, 10))}</span></p>
                    {(v.note || v.fileName) && (
                      <p className="truncate text-[12px] text-muted">
                        {v.fileName && <><Paperclip size={10} className="mr-1 inline" />{v.fileName} ({fmtSize(v.size)}) </>}{v.note}
                      </p>
                    )}
                  </div>
                  {v.fileId && <button type="button" aria-label={`Download ${v.fileName}`} onClick={() => download(v.fileId!, v.fileName ?? "document")} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-ink"><Download size={14} /></button>}
                  <button type="button" aria-label={`Delete ${v.label}`} onClick={() => deleteVersion(id, v.id)} className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={submitVersion} className="grid gap-2 sm:grid-cols-2">
            <Input aria-label="Version label" placeholder={`Version ${live.versions.length + 1}`} value={vLabel} onChange={(e) => setVLabel(e.target.value)} />
            <Input aria-label="Version note" placeholder="What changed (optional)" value={vNote} onChange={(e) => setVNote(e.target.value)} />
            <input ref={file} type="file" aria-label="Choose file" disabled={preview} className="text-[12px] text-muted sm:col-span-2" />
            {preview && <p className="text-[11px] text-faint sm:col-span-2">Set up your own workspace to upload files. The demo is not saved.</p>}
            <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving" : "Add version"}</Button></div>
          </form>
          {err && <p role="alert" className="mt-2 text-[12px] text-danger">{err}</p>}
        </div>
      )}
      {del && doc && <ConfirmDelete title="Delete document?" body={`"${doc.title}" and its uploaded files will be removed from this browser. This cannot be undone.`} onConfirm={() => { deleteDoc(doc.id); onClose(); }} onClose={() => setDel(false)} />}
    </Modal>
  );
}
