"use client";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { COUNTRIES, CURRICULA } from "@/lib/types";
import { supabaseConfigured } from "@/lib/supabase";
import Link from "next/link";
import { Button, Card, Field, Input, PageHeader, Select, SectionHeader } from "@/components/ui";

export default function Page() {
  const { data, saveProfile, user, signOut, viewing } = useStore();
  const router = useRouter();
  const p = data.profile;
  return (
    <>
      <PageHeader title="Profile" />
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

        {!viewing && (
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
        )}
      </div>
    </>
  );
}
