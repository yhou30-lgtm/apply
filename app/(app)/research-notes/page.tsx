"use client";
import { PageHeader } from "@/components/ui";
import { CrudList } from "@/components/CrudList";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/dates";

export default function Page() {
  const { data } = useStore();
  const uni = (id: string) => data.universities.find((u) => u.id === id)?.name ?? "";
  return (
    <>
      <PageHeader title="Research Notes" subtitle="Anything you find while researching, kept in one place and searchable." />
      <CrudList
        listKey="notes" noun="note" addLabel="Add note"
        emptyTitle="No notes yet" emptyBody="Write down what you learn from open days, websites and emails, and link it to a university if it belongs to one."
        blank={{ title: "", body: "", universityId: "", updatedAt: "" }}
        fields={[
          { key: "title", label: "Title", kind: "text", required: true, full: true },
          { key: "universityId", label: "Related university", kind: "uni", full: true },
          { key: "body", label: "Note", kind: "textarea", rows: 10 },
        ]}
        card={(n) => ({ title: n.title, meta: [uni(n.universityId), n.updatedAt && `updated ${fmtDate(n.updatedAt.slice(0, 10))}`], body: n.body })}
      />
    </>
  );
}
