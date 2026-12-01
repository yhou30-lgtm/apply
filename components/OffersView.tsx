"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Choice, DecisionStatus, Offer } from "@/lib/types";
import { CHOICE_LABEL, DECISION_LABEL } from "@/lib/types";
import { fmtDate } from "@/lib/dates";
import { Button, Card, Countdown, Empty, Field, Input, Modal, SectionHeader, Segmented, Select, Textarea, cx } from "./ui";
import { ConfirmDelete } from "./forms";

const tone: Record<DecisionStatus, string> = {
  awaiting: "bg-subtle text-muted", interview: "bg-accent-soft text-accent-ink", conditional: "bg-warn-soft text-warn",
  unconditional: "bg-ok-soft text-ok", rejected: "bg-danger-soft text-danger", waitlisted: "bg-subtle text-muted", withdrawn: "bg-subtle text-faint",
};
const decisions = Object.keys(DECISION_LABEL) as DecisionStatus[];
const POSITIVE: DecisionStatus[] = ["conditional", "unconditional"];

function Badge({ s }: { s: DecisionStatus }) {
  return <span className={cx("inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium", tone[s])}>{DECISION_LABEL[s]}</span>;
}

export function OffersView() {
  const { data, setChoice, deleteOffer } = useStore();
  const [view, setView] = useState<"table" | "compare">("table");
  const [editing, setEditing] = useState<Offer | "new" | null>(null);
  const [deleting, setDeleting] = useState<Offer | null>(null);
  const [picked, setPicked] = useState<string[] | null>(null); // null = all positive offers
  const name = (id: string) => data.universities.find((u) => u.id === id)?.name ?? "Deleted university";

  const offers = [...data.offers].sort((a, b) => (a.responseDeadline || "9999").localeCompare(b.responseDeadline || "9999"));
  const compare = offers.filter((o) => (picked ? picked.includes(o.id) : POSITIVE.includes(o.status)));
  const counts = decisions.map((s) => [s, offers.filter((o) => o.status === s).length] as const).filter(([, n]) => n > 0);
  const slot = (c: Choice) => offers.find((o) => o.choice === c);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented value={view} onChange={setView} options={[{ value: "table", label: "Decisions" }, { value: "compare", label: "Compare offers" }]} />
        <p className="text-[12px] text-muted">{counts.length ? counts.map(([s, n]) => `${n} ${DECISION_LABEL[s].toLowerCase()}`).join(", ") : "No decisions recorded"}</p>
        <Button variant="primary" className="ml-auto" onClick={() => setEditing("new")}><Plus size={14} /> Add decision</Button>
      </div>

      <Card className="mb-6">
        <SectionHeader title="Your choices" />
        <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {(["firm", "insurance", "final"] as const).map((c) => {
            const o = slot(c);
            return (
              <div key={c} className="px-4 py-3">
                <p className="text-[11px] uppercase tracking-wide text-faint">{CHOICE_LABEL[c]}{c !== "final" && " (UCAS, optional)"}</p>
                {o ? (
                  <>
                    <p className="mt-1 text-[13px] font-medium">{name(o.universityId)}</p>
                    <p className="text-[12px] text-muted">{o.course || "Course not set"}</p>
                    <button className="mt-1 text-[11px] text-accent hover:underline" onClick={() => setChoice(o.id, "")}>Clear</button>
                  </>
                ) : <p className="mt-1 text-[13px] text-faint">Not chosen</p>}
              </div>
            );
          })}
        </div>
      </Card>

      {offers.length === 0 ? (
        <Card><Empty title="No decisions yet" body="When a university replies, record it here: the decision, conditions, required grades and the date you must respond by."
          action={<Button variant="primary" onClick={() => setEditing("new")}><Plus size={14} /> Add decision</Button>} /></Card>
      ) : view === "table" ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead><tr className="border-b border-line text-[11px] uppercase tracking-wide text-faint">
              <th className="px-4 py-2.5 font-medium">University</th><th className="px-2 py-2.5 font-medium">Decision</th>
              <th className="px-2 py-2.5 font-medium">Decision date</th><th className="px-2 py-2.5 font-medium">Respond by</th>
              <th className="px-2 py-2.5 font-medium">Choice</th><th className="w-20 px-2 py-2.5" />
            </tr></thead>
            <tbody className="divide-y divide-line">
              {offers.map((o) => {
                const closed = o.choice !== "" || ["rejected", "withdrawn"].includes(o.status);
                return (
                  <tr key={o.id} className="hover:bg-subtle/50">
                    <td className="px-4 py-2.5">
                      <span className="font-medium">{name(o.universityId)}</span>
                      {o.demo && <span className="ml-2 rounded bg-warn-soft px-1 text-[10px] text-warn">Demo</span>}
                      <span className="block text-[12px] text-muted">{[o.course, o.offerType].filter(Boolean).join(" · ") || "Details not set"}</span>
                    </td>
                    <td className="px-2 py-2.5"><Badge s={o.status} /></td>
                    <td className="px-2 py-2.5 text-muted">{o.decisionDate ? fmtDate(o.decisionDate) : "Not set"}</td>
                    <td className="px-2 py-2.5">{o.responseDeadline ? <span className="flex items-center gap-2"><span className="text-muted">{fmtDate(o.responseDeadline)}</span><Countdown date={o.responseDeadline} completed={closed} /></span> : <span className="text-faint">Not set</span>}</td>
                    <td className="px-2 py-2.5">
                      <Select aria-label={`Choice for ${name(o.universityId)}`} className="h-7 w-36 text-[12px]" value={o.choice} onChange={(e) => setChoice(o.id, e.target.value as Choice)}>
                        {(Object.keys(CHOICE_LABEL) as Choice[]).map((c) => <option key={c} value={c}>{CHOICE_LABEL[c]}</option>)}
                      </Select>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex justify-end gap-0.5">
                        <button aria-label={`Edit ${name(o.universityId)}`} onClick={() => setEditing(o)} className="rounded p-1.5 text-muted hover:bg-subtle hover:text-ink"><Pencil size={14} /></button>
                        <button aria-label={`Delete ${name(o.universityId)}`} onClick={() => setDeleting(o)} className="rounded p-1.5 text-muted hover:bg-danger-soft hover:text-danger"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Offers to compare">
            <span className="mr-1 text-[12px] text-muted">Comparing:</span>
            {offers.map((o) => {
              const on = compare.some((c) => c.id === o.id);
              return (
                <button key={o.id} aria-pressed={on}
                  onClick={() => setPicked((picked ?? compare.map((c) => c.id)).includes(o.id) ? (picked ?? compare.map((c) => c.id)).filter((x) => x !== o.id) : [...(picked ?? compare.map((c) => c.id)), o.id])}
                  className={cx("rounded-md border px-2 py-1 text-[12px]", on ? "border-accent bg-accent text-white" : "border-line bg-surface text-muted hover:text-ink")}>
                  {name(o.universityId)}
                </button>
              );
            })}
          </div>
          {compare.length === 0 ? (
            <Card><Empty title="Nothing to compare" body="Offers with a conditional or unconditional decision appear here automatically. Pick others above to include them." /></Card>
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]" style={{ minWidth: 160 + compare.length * 200 }}>
                <thead><tr className="border-b border-line">
                  <th className="w-40 px-4 py-2.5" />
                  {compare.map((o) => <th key={o.id} className="px-3 py-2.5 text-[13px] font-semibold">{name(o.universityId)}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {([
                    ["Course", (o: Offer) => o.course || "Not set"],
                    ["Decision", (o: Offer) => <Badge key="b" s={o.status} />],
                    ["Offer type", (o: Offer) => o.offerType || "Not set"],
                    ["Required grades", (o: Offer) => o.requiredGrades || "Not set"],
                    ["Conditions", (o: Offer) => o.conditions || "None recorded"],
                    ["Respond by", (o: Offer) => (o.responseDeadline ? fmtDate(o.responseDeadline) : "Not set")],
                    ["Choice", (o: Offer) => CHOICE_LABEL[o.choice]],
                    ["Notes", (o: Offer) => o.notes || ""],
                  ] as [string, (o: Offer) => React.ReactNode][]).map(([label, fn]) => (
                    <tr key={label}>
                      <th scope="row" className="px-4 py-2.5 align-top text-[12px] font-medium text-muted">{label}</th>
                      {compare.map((o) => <td key={o.id} className="whitespace-pre-wrap px-3 py-2.5 align-top">{fn(o)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      {editing && <OfferForm initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDelete title="Delete this decision?" body={`The record for ${name(deleting.universityId)} will be removed.`} onConfirm={() => deleteOffer(deleting.id)} onClose={() => setDeleting(null)} />}
    </>
  );
}

function OfferForm({ initial, onClose }: { initial?: Offer; onClose: () => void }) {
  const { data, addOffer, updateOffer, setChoice } = useStore();
  const [f, setF] = useState({
    universityId: initial?.universityId ?? "", course: initial?.course ?? "", decisionDate: initial?.decisionDate ?? "",
    status: (initial?.status ?? "awaiting") as DecisionStatus, offerType: initial?.offerType ?? "", conditions: initial?.conditions ?? "",
    requiredGrades: initial?.requiredGrades ?? "", responseDeadline: initial?.responseDeadline ?? "", notes: initial?.notes ?? "",
    choice: (initial?.choice ?? "") as Choice,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const pickUni = (id: string) => setF((p) => ({ ...p, universityId: id, course: p.course || data.universities.find((u) => u.id === id)?.course || "" }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.universityId) return;
    const { choice, ...rest } = f;
    if (initial) { updateOffer(initial.id, rest); setChoice(initial.id, choice); }
    else {
      addOffer({ ...rest, choice: "" });
      // The new offer's id is not known here, so a choice made while creating is applied from the table.
    }
    onClose();
  };
  if (data.universities.length === 0) {
    return <Modal title="Add decision" onClose={onClose}><p className="text-[13px] text-muted">Add a university in My Universities first, then record its decision here.</p><div className="mt-4 flex justify-end"><Button onClick={onClose}>Close</Button></div></Modal>;
  }
  return (
    <Modal title={initial ? "Edit decision" : "Add decision"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="University">
            <Select required autoFocus value={f.universityId} onChange={(e) => pickUni(e.target.value)}>
              <option value="">Select</option>{data.universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
          <Field label="Course"><Input value={f.course} onChange={(e) => set("course", e.target.value)} /></Field>
          <Field label="Decision status">
            <Select value={f.status} onChange={(e) => set("status", e.target.value as DecisionStatus)}>{decisions.map((s) => <option key={s} value={s}>{DECISION_LABEL[s]}</option>)}</Select>
          </Field>
          <Field label="Decision date"><Input type="date" value={f.decisionDate} onChange={(e) => set("decisionDate", e.target.value)} /></Field>
          <Field label="Offer type" hint="e.g. Standard, Scholarship, Deferred entry"><Input value={f.offerType} onChange={(e) => set("offerType", e.target.value)} /></Field>
          <Field label="Response deadline"><Input type="date" value={f.responseDeadline} onChange={(e) => set("responseDeadline", e.target.value)} /></Field>
        </div>
        <Field label="Required grades"><Input value={f.requiredGrades} onChange={(e) => set("requiredGrades", e.target.value)} placeholder="As written in the offer" /></Field>
        <Field label="Conditions"><Textarea className="min-h-[64px]" value={f.conditions} onChange={(e) => set("conditions", e.target.value)} /></Field>
        {initial && (
          <Field label="Choice (UCAS Firm and Insurance are optional)">
            <Select value={f.choice} onChange={(e) => set("choice", e.target.value as Choice)}>
              {(Object.keys(CHOICE_LABEL) as Choice[]).map((c) => <option key={c} value={c}>{CHOICE_LABEL[c]}</option>)}
            </Select>
          </Field>
        )}
        <Field label="Notes"><Textarea className="min-h-[60px]" value={f.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{initial ? "Save changes" : "Add decision"}</Button>
        </div>
      </form>
    </Modal>
  );
}
