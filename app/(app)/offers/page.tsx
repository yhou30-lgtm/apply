"use client";
import { PageHeader } from "@/components/ui";
import { OffersView } from "@/components/OffersView";

export default function Page() {
  return (
    <>
      <PageHeader title="Offers & Decisions" subtitle="Record results, compare offers and track your final choice." />
      <OffersView />
    </>
  );
}
