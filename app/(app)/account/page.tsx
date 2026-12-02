"use client";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Button, Card, PageHeader, SectionHeader } from "@/components/ui";

export default function Page() {
  const { user, signOut } = useStore();
  const router = useRouter();
  return (
    <>
      <PageHeader title="Account" />
      <div className="max-w-2xl">
        <Card>
          <SectionHeader title="Counsellor account" />
          <div className="space-y-3 p-4 text-[13px]">
            <p className="text-muted">Signed in as <span className="text-ink">{user?.email}</span></p>
            <Button onClick={async () => { await signOut(); router.replace("/"); }}>Sign out</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
