"use client";
import { useMemo, useState } from "react";
import { ExternalLink, Plus, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ReqRow } from "@/lib/types";
import { Button, Card, Check_, Empty, Field, Input, Modal, Select, Textarea, cx } from "./ui";

type RowFilter = "" | "empty" | "open" | "done";

function safeUrl(u: string): string {
  return /^https?:\/\//i.test(u) ? u : u ? `https://${u}` : "";
}

export function RequirementsMatrix({ universityId }: { universityId?: string }) {
  const { data, upsertCell, addReqRow, renameReqRow, deleteReqRow } = useStore();
  const { universities, requirementRows: rows, requirementCells: cells } = data;
  const [shown, setShown] = useState<string[] | null>(null); // null means all
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<RowFilter>("");
  const [newRow, setNewRow] = useState("");
  const [editCell, setEditCell] = useState<{ rowId: string; uniId: string } | null>(null);
  const [editRow, setEditRow] = useState<ReqRow | null>(null);

  const cols = universityId
    ? universities.filter((u) => u.id === universityId)
    : universities.filter((u) => shown === null || shown.includes(u.id));
  const cellOf = (rowId: string, uniId: string) => cells.find((c) => c.rowId === rowId && c.universityId === uniId);

  const visibleRows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (s && !r.label.toLowerCase().includes(s)) return false;
      if (!filter || cols.length === 0) return true;
      const cs = cols.map((u) => cells.find((c) => c.rowId === r.id && c.universityId === u.id));
      if (filter === "empty") return cs.some((c) => !c || !c.value.trim());
      if (filter === "open") return cs.some((c) => c && c.value.trim() && !c.done);
      return cs.every((c) => c && c.done);
    });
  }, [rows, cells, cols, q, filter]);

  if (universities.length === 0) {
    return <Card><Empty title="Add a university first" body="The matrix has one column per university. Add the universities you are considering, then fill in what each one asks for." /></Card>;
  }

  const toggleCol = (id: string) =>
    setShown((p) => {
      const cur = p ?? universities.map((u) => u.id);
      return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    });
  const progress = (uniId: string) => {
    const filled = rows.filter((r) => cellOf(r.id, uniId)?.value.trim()).length;
    const done = rows.filter((r) => cellOf(r.id, uniId)?.done).length;
    return `${done}/${rows.length} done, ${filled} filled`;
  };

  return (
    <>
      <p className="mb-4 max-w-2xl text-[13px] text-muted">
        Nothing here is pre-filled. Enter what each university asks for from its official site, and paste the source link so you can check it later.
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] sm:w-56">
          <Search size={14} className="absolute left-2.5 top-2.5 text-faint" />
          <Input aria-label="Search requirements" className="pl-8" placeholder="Search requirements" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select aria-label="Filter requirements" className="w-52" value={filter} onChange={(e) => setFilter(e.target.value as RowFilter)}>
          <option value="">All requirements</option>
          <option value="empty">Not filled in yet</option>
          <option value="open">Filled in, not completed</option>
          <option value="done">Completed for all shown</option>
        </Select>
        {!universityId && (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Universities to compare">
            {universities.map((u) => {
              const on = shown === null || shown.includes(u.id);
              return (
                <button key={u.id} onClick={() => toggleCol(u.id)} aria-pressed={on}
                  className={cx("rounded-md border px-2 py-1 text-[12px] transition-colors", on ? "border-accent bg-accent text-white" : "border-line bg-surface text-muted hover:text-ink")}>
                  {u.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Card className="overflow-x-auto">
        {cols.length === 0 ? (
          <Empty title="No universities selected" body="Turn on at least one university above to compare." />
        ) : visibleRows.length === 0 ? (
          <Empty title="No matching requirements" body="Change the search or filter." action={<Button onClick={() => { setQ(""); setFilter(""); }}>Clear filters</Button>} />
        ) : (
          <table className="w-full border-collapse text-left text-[13px]" style={{ minWidth: 200 + cols.length * 190 }}>
            <thead>
              <tr className="border-b border-line">
                <th className="sticky left-0 z-10 w-48 bg-surface px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-faint">Requirement</th>
                {cols.map((u) => (
                  <th key={u.id} className="px-3 py-2.5 align-bottom">
                    <span className="block text-[13px] font-semibold normal-case text-ink">{u.name}</span>
                    <span className="block text-[11px] font-normal text-faint">{progress(u.id)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleRows.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="sticky left-0 z-10 bg-surface px-4 py-2 align-top text-[13px] font-medium">
                    <button onClick={() => setEditRow(r)} className="text-left hover:underline" title="Rename or delete this row">{r.label}</button>
                  </th>
                  {cols.map((u) => {
                    const c = cellOf(r.id, u.id);
                    const has = Boolean(c?.value.trim());
                    return (
                      <td key={u.id} className={cx("px-3 py-2 align-top", c?.done && "bg-ok-soft/40")}>
                        <div className="flex items-start gap-2">
                          {has && (
                            <div className="pt-0.5">
                              <Check_ checked={Boolean(c?.done)} onChange={() => upsertCell(r.id, u.id, { done: !c?.done })} label={`Mark ${r.label} for ${u.name} ${c?.done ? "not done" : "done"}`} />
                            </div>
                          )}
                          <button onClick={() => setEditCell({ rowId: r.id, uniId: u.id })} className="min-w-0 flex-1 text-left" aria-label={`Edit ${r.label} for ${u.name}`}>
                            {has ? (
                              <span className={cx("line-clamp-3 block whitespace-pre-wrap break-words", c?.done && "text-muted")}>{c!.value}</span>
                            ) : (
                              <span className="text-faint hover:text-ink">Add</span>
                            )}
                            {c?.source && <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-accent"><ExternalLink size={10} /> Source</span>}
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <form
          className="flex gap-2 border-t border-line p-3"
          onSubmit={(e) => { e.preventDefault(); if (newRow.trim()) { addReqRow(newRow.trim()); setNewRow(""); } }}
        >
          <Input aria-label="New requirement name" placeholder="Add a custom requirement, e.g. Portfolio" value={newRow} onChange={(e) => setNewRow(e.target.value)} className="max-w-xs" />
          <Button type="submit"><Plus size={14} /> Add row</Button>
        </form>
      </Card>

      {editCell && <CellModal {...editCell} onClose={() => setEditCell(null)} />}
      {editRow && (
        <RowModal row={editRow} onClose={() => setEditRow(null)}
          onRename={(l) => renameReqRow(editRow.id, l)} onDelete={() => deleteReqRow(editRow.id)} />
      )}
    </>
  );
}

function CellModal({ rowId, uniId, onClose }: { rowId: string; uniId: string; onClose: () => void }) {
  const { data, upsertCell } = useStore();
  const row = data.requirementRows.find((r) => r.id === rowId);
  const uni = data.universities.find((u) => u.id === uniId);
  const cell = data.requirementCells.find((c) => c.rowId === rowId && c.universityId === uniId);
  const [f, setF] = useState({ value: cell?.value ?? "", note: cell?.note ?? "", source: cell?.source ?? "", done: cell?.done ?? false });
  const link = safeUrl(f.source.trim());
  return (
    <Modal title={`${row?.label ?? "Requirement"}: ${uni?.name ?? ""}`} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); upsertCell(rowId, uniId, { ...f, source: f.source.trim() }); onClose(); }}>
        <Field label="Requirement" hint="Copy it from the official site, in your own words or exactly.">
          <Textarea autoFocus value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        </Field>
        <Field label="Official source link"><Input value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} placeholder="https://" /></Field>
        {link && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12px] text-accent hover:underline"><ExternalLink size={11} /> Open source</a>}
        <Field label="Notes"><Textarea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className="min-h-[60px]" /></Field>
        <label className="flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={f.done} onChange={(e) => setF({ ...f, done: e.target.checked })} /> I have met or completed this requirement
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">Save</Button>
        </div>
      </form>
    </Modal>
  );
}

function RowModal({ row, onClose, onRename, onDelete }: { row: ReqRow; onClose: () => void; onRename: (l: string) => void; onDelete: () => void }) {
  const [label, setLabel] = useState(row.label);
  return (
    <Modal title="Edit requirement row" onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (label.trim()) onRename(label.trim()); onClose(); }}>
        <Field label="Name"><Input autoFocus value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
        <div className="flex justify-between pt-1">
          <Button type="button" variant="danger" onClick={() => { onDelete(); onClose(); }}>Delete row and its entries</Button>
          <div className="flex gap-2">
            <Button type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary">Save</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
