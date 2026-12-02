"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { listLinks, removeLink, requestConnection, type Link } from "@/lib/roles";
import { Button, Card, Empty, Input, PageHeader, SectionHeader } from "@/components/ui";
import { ConfirmDelete } from "@/components/forms";
import { fmtDate } from "@/lib/dates";

const REPLY = {
  sent: "Request sent. The student sees it under Settings, Counsellors, and must approve it before you can open their workspace.",
  exists: "You already sent a request to this student, or you are already connected.",
  not_found: "No student has that ID. Check it with the student: it looks like K7M2-9QXP.",
  not_counsellor: "Only counsellor accounts can send requests.",
} as const;

export default function Page() {
  const { startViewing, role } = useStore();
  const router = useRouter();
  const [links, setLinks] = useState<Link[] | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<Link | null>(null);
  const [err, setErr] = useState("");

  const refresh = useCallback(() => listLinks().then((l) => { setLinks(l); setErr(""); }, (e: Error) => setErr(e.message)), []);
  useEffect(() => {
    if (role !== "counsellor") return;
    refresh();
    const t = setInterval(refresh, 20000);
    return () => clearInterval(t);
  }, [role, refresh]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true); setMsg(null);
    try {
      const r = await requestConnection(code);
      setMsg({ ok: r === "sent", text: REPLY[r] });
      if (r === "sent") { setCode(""); refresh(); }
    } catch (x) { setMsg({ ok: false, text: (x as Error).message }); }
    finally { setBusy(false); }
  };

  const students = (links ?? []).filter((l) => l.status === "approved");
  const waiting = (links ?? []).filter((l) => l.status === "pending");
  const label = (l: Link) => l.other_name || `Student ${l.other_code ?? ""}`.trim();
  const open = (l: Link) => { startViewing(l.other_id, label(l)); router.push("/home"); };

  return (
    <>
      <PageHeader title="Students" subtitle="Connect to a student with their ID. They must approve before you can see their workspace." />
      <div className="max-w-2xl space-y-6">
        <Card>
          <SectionHeader title="Connect to a student" />
          <form onSubmit={send} className="space-y-2 p-4">
            <div className="flex gap-2">
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Student ID, e.g. K7M2-9QXP" aria-label="Student ID" autoComplete="off" />
              <Button type="submit" variant="primary" disabled={busy || !code.trim()}>{busy ? "Sending" : "Send request"}</Button>
            </div>
            {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-[12px] text-ok" : "text-[12px] text-danger"}>{msg.text}</p>}
            <p className="text-[12px] text-faint">Students find their ID under Settings, Counsellors.</p>
          </form>
        </Card>

        <Card>
          <SectionHeader title="Your students" count={students.length} />
          {err ? <p role="alert" className="p-4 text-[13px] text-danger">Could not load: {err}</p> : links === null ? (
            <p className="p-4 text-[13px] text-muted">Loading</p>
          ) : students.length === 0 ? (
            <Empty title="No connected students yet" body="Once a student approves your request, their name appears here." />
          ) : (
            <ul className="divide-y divide-line">
              {students.map((l) => (
                <li key={l.conn_id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <button onClick={() => open(l)} className="min-w-0 text-left" aria-label={`Open ${label(l)}'s workspace`}>
                    <span className="block truncate text-[14px] font-medium text-accent hover:underline">{label(l)}</span>
                    <span className="block text-[12px] text-muted">{[l.other_code, l.other_email].filter(Boolean).join(" · ")}</span>
                  </button>
                  <Button variant="ghost" onClick={() => setRemoving(l)}>Disconnect</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {waiting.length > 0 && (
          <Card>
            <SectionHeader title="Waiting for approval" count={waiting.length} />
            <ul className="divide-y divide-line">
              {waiting.map((l) => (
                <li key={l.conn_id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span><span className="block text-[13px] font-medium">{l.other_code}</span><span className="block text-[12px] text-muted">Sent {fmtDate(l.created_at.slice(0, 10))}</span></span>
                  <Button variant="ghost" onClick={() => setRemoving(l)}>Cancel request</Button>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
      {removing && (
        <ConfirmDelete title={removing.status === "pending" ? "Cancel this request?" : "Disconnect from this student?"}
          body={removing.status === "pending" ? "The student will no longer see it." : "You will lose access to their workspace. They can approve you again later."}
          onConfirm={() => removeLink(removing.conn_id).then(refresh, (e: Error) => setErr(e.message))} onClose={() => setRemoving(null)} />
      )}
    </>
  );
}
