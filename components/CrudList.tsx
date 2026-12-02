"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useStore, uniName } from "@/lib/store";
import type { ListKey, Lists } from "@/lib/types";
import { Button, Card, Empty, Field, Input, Modal, Pill, Select, Textarea } from "./ui";
import { ConfirmDelete } from "./forms";

export type FieldSpec = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "select" | "date" | "uni" | "unis" | "url";
  options?: [string, string][];
  required?: boolean;
  placeholder?: string;
  full?: boolean; // span both columns
  rows?: number;
};

export interface CardView {
  title: string;
  meta?: (string | false | undefined)[];
  badge?: string;
  body?: string;
}

interface Props<K extends ListKey> {
  listKey: K;
  noun: string; // "essay"
  addLabel: string;
  fields: FieldSpec[];
  blank: Omit<Lists[K], "id">;
  card: (item: Lists[K]) => CardView;
  emptyTitle: string;
  emptyBody: string;
  /** Optional dropdown filter on one field. */
  filter?: { key: string; label: string; options: [string, string][] };
  /** Extra buttons on each row, for example "Shortlist". */
  actions?: (item: Lists[K]) => ReactNode;
  /** Only show items that pass this test (used by the Shortlist page). */
  only?: (item: Lists[K]) => boolean;
  hideAdd?: boolean;
}

export function CrudList<K extends ListKey>(p: Props<K>) {
  const { data, addItem, updateItem, deleteItem } = useStore();
  const items = (data[p.listKey] as Lists[K][]).filter((x) => !p.only || p.only(x));
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("");
  const [editing, setEditing] = useState<Lists[K] | "new" | null>(null);
  const [deleting, setDeleting] = useState<Lists[K] | null>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((x) => {
      if (p.filter && flt && (x as unknown as Record<string, string>)[p.filter.key] !== flt) return false;
      if (!needle) return true;
      return Object.values(x as unknown as Record<string, unknown>).some((v) => typeof v === "string" && v.toLowerCase().includes(needle));
    });
  }, [items, q, flt, p.filter]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-2.5 top-2.5 text-faint" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search" className="pl-8" />
        </div>
        {p.filter && (
          <Select value={flt} onChange={(e) => setFlt(e.target.value)} aria-label={p.filter.label} className="w-44">
            <option value="">{p.filter.label}: all</option>
            {p.filter.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        )}
        {!p.hideAdd && <Button variant="primary" className="ml-auto" onClick={() => setEditing("new")}><Plus size={14} />{p.addLabel}</Button>}
      </div>

      {items.length === 0 ? (
        <Card><Empty title={p.emptyTitle} body={p.emptyBody} action={!p.hideAdd && <Button variant="primary" onClick={() => setEditing("new")}><Plus size={14} />{p.addLabel}</Button>} /></Card>
      ) : shown.length === 0 ? (
        <Card><Empty title="Nothing matches" body="Try a different search or filter." /></Card>
      ) : (
        <ul className="space-y-3">
          {shown.map((x) => {
            const v = p.card(x);
            return (
              <li key={(x as { id: string }).id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium">{v.title}</p>
                      {v.meta && v.meta.filter(Boolean).length > 0 && <p className="mt-0.5 text-[12px] text-muted">{v.meta.filter(Boolean).join(" · ")}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {v.badge && <Pill>{v.badge}</Pill>}
                      {p.actions?.(x)}
                      <button onClick={() => setEditing(x)} aria-label={`Edit ${p.noun}`} className="rounded p-1.5 text-muted hover:bg-subtle"><Pencil size={14} /></button>
                      <button onClick={() => setDeleting(x)} aria-label={`Delete ${p.noun}`} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-danger"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  {v.body && <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-muted">{v.body.length > 280 ? `${v.body.slice(0, 280)}...` : v.body}</p>}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <ItemForm
          noun={p.noun} fields={p.fields}
          initial={editing === "new" ? (p.blank as unknown as Record<string, unknown>) : (editing as unknown as Record<string, unknown>)}
          isNew={editing === "new"}
          onClose={() => setEditing(null)}
          onSave={(vals) => {
            if (editing === "new") addItem(p.listKey, vals as unknown as Omit<Lists[K], "id">);
            else updateItem(p.listKey, (editing as { id: string }).id, vals as never);
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete title={`Delete this ${p.noun}?`} body={`"${p.card(deleting).title}" will be removed. This cannot be undone.`}
          onConfirm={() => deleteItem(p.listKey, (deleting as { id: string }).id)} onClose={() => setDeleting(null)} />
      )}
    </>
  );
}

function ItemForm({ noun, fields, initial, isNew, onClose, onSave }: {
  noun: string; fields: FieldSpec[]; initial: Record<string, unknown>; isNew: boolean; onClose: () => void; onSave: (v: Record<string, unknown>) => void;
}) {
  const { data } = useStore();
  const [f, setF] = useState<Record<string, unknown>>(() => {
    const { id: _id, ...rest } = initial; // eslint-disable-line @typescript-eslint/no-unused-vars
    return rest;
  });
  const set = (k: string, v: unknown) => setF((s) => ({ ...s, [k]: v }));
  const str = (k: string) => (typeof f[k] === "string" ? (f[k] as string) : "");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const fl of fields) if (fl.required && !str(fl.key).trim()) return;
    const clean = { ...f };
    for (const fl of fields) if (fl.kind === "text" || fl.kind === "url") clean[fl.key] = str(fl.key).trim();
    onSave(clean);
    onClose();
  };
  return (
    <Modal title={`${isNew ? "Add" : "Edit"} ${noun}`} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        {fields.map((fl, i) => {
          const wide = fl.full || fl.kind === "textarea" || fl.kind === "unis";
          let input: ReactNode;
          if (fl.kind === "textarea") input = <Textarea rows={fl.rows} value={str(fl.key)} onChange={(e) => set(fl.key, e.target.value)} placeholder={fl.placeholder} />;
          else if (fl.kind === "select") input = <Select value={str(fl.key)} onChange={(e) => set(fl.key, e.target.value)}>{fl.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>;
          else if (fl.kind === "uni") input = (
            <Select value={str(fl.key)} onChange={(e) => set(fl.key, e.target.value)}>
              <option value="">None</option>
              {data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          );
          else if (fl.kind === "unis") {
            const ids = (Array.isArray(f[fl.key]) ? f[fl.key] : []) as string[];
            input = data.universities.length === 0 ? <p className="text-[12px] text-faint">Add universities in My Universities first.</p> : (
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
                {data.universities.map((u) => (
                  <label key={u.id} className="flex items-center gap-1.5">
                    <input type="checkbox" checked={ids.includes(u.id)} onChange={() => set(fl.key, ids.includes(u.id) ? ids.filter((x) => x !== u.id) : [...ids, u.id])} />
                    {u.name}
                  </label>
                ))}
              </div>
            );
          }
          else input = <Input autoFocus={i === 0} required={fl.required} type={fl.kind === "date" ? "date" : fl.kind === "url" ? "url" : "text"} value={str(fl.key)} onChange={(e) => set(fl.key, e.target.value)} placeholder={fl.placeholder} />;
          if (fl.kind === "unis") return <div key={fl.key} className="sm:col-span-2"><span className="mb-1 block text-[12px] font-medium text-muted">{fl.label}</span>{input}</div>;
          return <div key={fl.key} className={wide || fl.full ? "sm:col-span-2" : undefined}><Field label={fl.label}>{input}</Field></div>;
        })}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">Save</Button>
        </div>
      </form>
    </Modal>
  );
}

export const uniOf = (data: Parameters<typeof uniName>[0], id: string) => (id ? uniName(data, id) : "");
