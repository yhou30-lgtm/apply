"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { COUNTRIES, CURRICULA } from "@/lib/types";
import type { AppData } from "@/lib/types";
import { supabaseConfigured } from "@/lib/supabase";
import Link from "next/link";
import { Button, Card, Field, Input, PageHeader, Select, SectionHeader } from "@/components/ui";
import { ConfirmDelete } from "@/components/forms";

export default function Settings() {
  const { data, saveProfile, loadDemo, clearDemo, hasDemo, resetAll, replaceAll, user, signOut } = useStore();
  const router = useRouter();
  const p = data.profile;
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

  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl space-y-6">
        <Card>
          <SectionHeader title="Profile" />
          <div className="grid gap-3 p-4 sm:grid-cols-2">
            <Field label="Name"><Input value={p.name} onChange={(e) => saveProfile({ name: e.target.value })} /></Field>
            <Field label="Curriculum">
              <Select value={p.curriculum} onChange={(e) => saveProfile({ curriculum: e.target.value })}>
                <option value="">Not set</option>{CURRICULA.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Entry year"><Input value={p.entryYear} onChange={(e) => saveProfile({ entryYear: e.target.value })} placeholder="2027" /></Field>
            <Field label="Intended major"><Input value={p.majors} onChange={(e) => saveProfile({ majors: e.target.value })} /></Field>
            <div className="sm:col-span-2">
              <span className="mb-1 block text-[12px] font-medium text-muted">Application countries</span>
              <div className="flex flex-wrap gap-3 text-[13px]">
                {COUNTRIES.map((c) => (
                  <label key={c} className="flex items-center gap-1.5">
                    <input type="checkbox" checked={p.countries.includes(c)}
                      onChange={() => saveProfile({ countries: p.countries.includes(c) ? p.countries.filter((x) => x !== c) : [...p.countries, c] })} />
                    {c}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </Card>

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

        <Card>
          <SectionHeader title="Account" />
          <div className="space-y-3 p-4 text-[13px]">
            {user ? (
              <>
                <p className="text-muted">Signed in as <span className="text-ink">{user.email}</span></p>
                <Button onClick={async () => { await signOut(); router.replace("/"); }}>Sign out</Button>
              </>
            ) : supabaseConfigured ? (
              <>
                <p className="text-muted">Create an account to keep your workspace and files online and open them on any device.</p>
                <div className="flex gap-2">
                  <Link href="/signup" className="inline-flex h-8 items-center rounded-md bg-accent px-3 text-[13px] font-medium text-white">Create account</Link>
                  <Link href="/login" className="inline-flex h-8 items-center rounded-md border border-line bg-surface px-3 text-[13px]">Sign in</Link>
                </div>
              </>
            ) : (
              <p className="text-muted">Accounts are not turned on for this copy of APPLY, so everything is saved in this browser.</p>
            )}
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
