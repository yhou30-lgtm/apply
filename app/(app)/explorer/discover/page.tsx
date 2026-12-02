"use client";
import { PageHeader } from "@/components/ui";
import { ExplorerList } from "@/components/Explorer";

export default function Page() {
  return (
    <>
      <PageHeader title="Discover" subtitle="Universities you are looking into. APPLY has no built-in university database, so you add them and copy facts from official sites." />
      <ExplorerList />
    </>
  );
}
