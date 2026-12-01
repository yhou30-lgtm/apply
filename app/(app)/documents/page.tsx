"use client";
import { PageHeader } from "@/components/ui";
import { DocumentsView } from "@/components/DocumentsView";

export default function Page() {
  return (
    <>
      <PageHeader title="Documents" subtitle="Every application document, its status and versions, in one place." />
      <DocumentsView />
    </>
  );
}
