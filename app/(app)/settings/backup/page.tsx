"use client";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import type { AppData } from "@/lib/types";
import { supabaseConfigured } from "@/lib/supabase";
import { Button, Card, PageHeader, SectionHeader } from "@/components/ui";
import { ConfirmDelete } from "@/components/forms";

export default function Page() {
  const { data, loadDemo, clearDemo, hasDemo, resetAll, replaceAll, user, viewing } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "apply-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };
  const importJson = async (f: File) => {
    try {
      const j = JSON.parse(await f.text()) as AppData;
      if (!j || !Array.isArray(j.universities) || !Array.isArray(j.tasks)) throw new Error("not an APPLY backup");
      replaceAll({ ...data, ...j, profile: { ...data.profile, ...j.profile, onboarded: true }, deadlines: j.deadlines ?? [], activity: j.activity ?? [] });
      setMsg("Backup restored.");
    } catch (e) {
      setMsg(`Could not import: ${(e as Error).message}`);
    }
  };

  if (viewing) return <><PageHeader title="Data & Backup" /><p className="text-[13px] text-muted">Backup, import and delete are not available while you work in a student&apos;s workspace.</p></>;
  return (
    <>
      <PageHeader title="Data & Backup" />
      <div className="max-w-2xl space-y-6">
        <Card>
          <SectionHeader title="Data" />
          <div className="space-y-4 p-4 text-[13px]">
            <p className="text-muted">
              {user ? "Your workspace and uploaded files are saved to your account and are private to you." : supabaseConfigured ? "You are not signed in, so your data is stored in this browser only. Sign in to save it online." : "Accounts are off. Your data is stored in this browser only. Export a backup before clearing browser data. Uploaded document files are kept in this browser only and are not in the backup."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={exportJson}>Export backup</Button>
              <Button onClick={() => file.current?.click()}>Import backup</Button>
              <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
              {hasDemo ? <Button onClick={clearDemo}>Clear demo data</Button> : <Button onClick={loadDemo}>Load demo data</Button>}
              <Button variant="danger" onClick={() => setConfirmReset(true)}>Delete all my data</Button>
            </div>
            {msg && <p role="status" className="text-muted">{msg}</p>}
          </div>
        </Card>

      </div>
      {confirmReset && (
        <ConfirmDelete title="Delete all data?" body="Universities, tasks, deadlines and profile will be erased. You will go through setup again. Export a backup first if unsure."
          onConfirm={resetAll} onClose={() => setConfirmReset(false)} />
      )}
    </>
  );
}
