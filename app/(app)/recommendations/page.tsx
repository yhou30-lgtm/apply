"use client";
import { PageHeader } from "@/components/ui";
import { CrudList } from "@/components/CrudList";
import { useStore } from "@/lib/store";
import { REC_STATUS_LABEL } from "@/lib/types";
import { fmtDate } from "@/lib/dates";

const STATUS: [string, string][] = Object.entries(REC_STATUS_LABEL);

export default function Page() {
  const { data } = useStore();
  const names = (ids: string[]) => ids.map((i) => data.universities.find((u) => u.id === i)?.name).filter(Boolean).join(", ");
  return (
    <>
      <PageHeader title="Recommendations" subtitle="Who you will ask, which universities they write for, and where each request stands." />
      <CrudList
        listKey="recs" noun="recommender" addLabel="Add recommender"
        emptyTitle="No recommenders yet" emptyBody="Add each teacher or counselor you plan to ask, then update the status as you go."
        blank={{ name: "", role: "", email: "", universityIds: [], status: "to_ask", askBy: "", notes: "" }}
        filter={{ key: "status", label: "Status", options: STATUS }}
        fields={[
          { key: "name", label: "Name", kind: "text", required: true },
          { key: "role", label: "Role or subject", kind: "text", placeholder: "e.g. Economics teacher" },
          { key: "email", label: "Email", kind: "text" },
          { key: "status", label: "Status", kind: "select", options: STATUS },
          { key: "askBy", label: "Ask by", kind: "date" },
          { key: "universityIds", label: "Writes for", kind: "unis" },
          { key: "notes", label: "Notes", kind: "textarea", rows: 3 },
        ]}
        card={(r) => ({
          title: r.name,
          meta: [r.role, r.email, r.askBy && `ask by ${fmtDate(r.askBy)}`, r.universityIds.length > 0 && `for ${names(r.universityIds)}`],
          badge: REC_STATUS_LABEL[r.status],
          body: r.notes,
        })}
      />
    </>
  );
}
