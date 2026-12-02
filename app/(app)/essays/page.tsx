"use client";
import { PageHeader } from "@/components/ui";
import { CrudList } from "@/components/CrudList";
import { useStore } from "@/lib/store";
import { ESSAY_STATUS_LABEL } from "@/lib/types";
import { fmtDate } from "@/lib/dates";

const STATUS: [string, string][] = Object.entries(ESSAY_STATUS_LABEL);

export default function Page() {
  const { data } = useStore();
  const uni = (id: string) => data.universities.find((u) => u.id === id)?.name ?? "";
  return (
    <>
      <PageHeader title="Essays & Writing" subtitle="Personal statements, supplements and any other writing, with drafts kept next to the prompt." />
      <CrudList
        listKey="essays" noun="essay" addLabel="Add essay"
        emptyTitle="No essays yet" emptyBody="Add each essay you need to write, paste the prompt, and keep your latest draft here."
        blank={{ title: "", universityId: "", prompt: "", wordLimit: "", wordCount: "", status: "idea", dueDate: "", text: "" }}
        filter={{ key: "status", label: "Status", options: STATUS }}
        fields={[
          { key: "title", label: "Title", kind: "text", required: true, full: true, placeholder: "e.g. Personal statement" },
          { key: "universityId", label: "For university", kind: "uni" },
          { key: "status", label: "Status", kind: "select", options: STATUS },
          { key: "wordLimit", label: "Word limit", kind: "text", placeholder: "e.g. 650" },
          { key: "wordCount", label: "Current word count", kind: "text" },
          { key: "dueDate", label: "Due date", kind: "date" },
          { key: "prompt", label: "Prompt", kind: "textarea", rows: 3 },
          { key: "text", label: "Draft", kind: "textarea", rows: 10 },
        ]}
        card={(e) => ({
          title: e.title,
          meta: [uni(e.universityId), e.dueDate && `due ${fmtDate(e.dueDate)}`, e.wordLimit && `${e.wordCount || "0"} / ${e.wordLimit} words`],
          badge: ESSAY_STATUS_LABEL[e.status],
          body: e.text || e.prompt,
        })}
      />
    </>
  );
}
