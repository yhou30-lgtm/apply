"use client";
import { useCallback, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { approveLink, listLinks, removeLink, type Link } from "@/lib/roles";
import { Button, Card, Empty, PageHeader, SectionHeader } from "@/components/ui";
import { ConfirmDelete } from "@/components/forms";

export default function Page() {
  const { role, studentCode, viewing, refreshLinks } = useStore();
  const [links, setLinks] = useState<Link[] | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [removing, setRemoving] = useState<Link | null>(null);

  const refresh = useCallback(() => listLinks().then((l) => { setLinks(l); setErr(""); refreshLinks(); }, (e: Error) => setErr(e.message)), [refreshLinks]);
  useEffect(() => { if (role === "student" && !viewing) refresh(); }, [role, viewing, refresh]);

  if (role !== "student" || viewing) {
    return <><PageHeader title="Counsellors" /><Card><Empty title="Not available here" body="Counsellor connections belong to the student. Sign in as the student to manage them." /></Card></>;
  }
  const pending = (links ?? []).filter((l) => l.status === "pending");
  const approved = (links ?? []).filter((l) => l.status === "approved");
  const act = (fn: () => Promise<void>) => fn().then(refresh, (e: Error) => setErr(e.message));
  const who = (l: Link) => [l.other_name || "A counsellor", l.other_email].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader title="Counsellors" subtitle="Share your ID with your counsellor. They can only see and edit your workspace after you approve them." />
      <div className="max-w-2xl space-y-6">
        <Card>
          <SectionHeader title="Your student ID" />
          <div className="flex items-center justify-between gap-3 p-4">
            <span className="select-all font-mono text-[18px] font-semibold tracking-wider">{studentCode || "..."}</span>
            <Button disabled={!studentCode} onClick={() => { navigator.clipboard?.writeText(studentCode).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => undefined); }}>{copied ? "Copied" : "Copy"}</Button>
          </div>
        </Card>
        {err && <p role="alert" className="text-[13px] text-danger">Could not load: {err}</p>}
        <Card>
          <SectionHeader title="Requests to connect" count={pending.length} />
          {links === null ? <p className="p-4 text-[13px] text-muted">Loading</p> : pending.length === 0 ? (
            <Empty title="No requests waiting" body="When a counsellor enters your ID, their request appears here." />
          ) : (
            <ul className="divide-y divide-line">
              {pending.map((l) => (
                <li key={l.conn_id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{who(l)}</p>
                    <p className="text-[12px] text-muted">Wants to view and edit your workspace.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="primary" onClick={() => act(() => approveLink(l.conn_id))}>Approve</Button>
                    <Button onClick={() => act(() => removeLink(l.conn_id))}>Decline</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <SectionHeader title="Connected counsellors" count={approved.length} />
          {approved.length === 0 ? <Empty title="No counsellor connected" /> : (
            <ul className="divide-y divide-line">
              {approved.map((l) => (
                <li key={l.conn_id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <p className="min-w-0 truncate text-[13px] font-medium">{who(l)}</p>
                  <Button variant="danger" onClick={() => setRemoving(l)}>Remove access</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {removing && (
        <ConfirmDelete title="Remove this counsellor?" body="They will no longer be able to see or edit your workspace. Your data is not deleted."
          onConfirm={() => act(() => removeLink(removing.conn_id))} onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
