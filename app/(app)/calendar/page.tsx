"use client";
import { CalendarView } from "@/components/CalendarView";
import { PageHeader } from "@/components/ui";

export default function CalendarPage() {
  return (
    <>
      <PageHeader title="Deadline Calendar" subtitle="Application deadlines come from your universities. Add everything else here." />
      <CalendarView />
    </>
  );
}
