"use client";
import { PageHeader } from "@/components/ui";
import { ExplorerList } from "@/components/Explorer";

export default function Page() {
  return (
    <>
      <PageHeader title="Shortlist" subtitle="The universities you starred in Discover." />
      <ExplorerList shortlistOnly />
    </>
  );
}
