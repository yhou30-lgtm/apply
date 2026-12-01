"use client";
import { PageHeader } from "@/components/ui";
import { RequirementsMatrix } from "@/components/RequirementsMatrix";

export default function Page() {
  return (
    <>
      <PageHeader title="Requirements" subtitle="Compare what each university asks for." />
      <RequirementsMatrix />
    </>
  );
}
