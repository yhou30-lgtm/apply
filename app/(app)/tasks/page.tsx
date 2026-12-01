"use client";
import { PageHeader } from "@/components/ui";
import { TaskBoard } from "@/components/TaskBoard";
import { useStore } from "@/lib/store";

export default function TasksPage() {
  const { data } = useStore();
  const open = data.tasks.filter((t) => t.status !== "done").length;
  return (
    <>
      <PageHeader title="Tasks & Checklist" subtitle={`${open} open, ${data.tasks.length - open} done`} />
      <TaskBoard />
    </>
  );
}
