"use client";
import { PageHeader } from "@/components/ui";
import { CrudList } from "@/components/CrudList";
import { EXTRA_KIND_LABEL } from "@/lib/types";

const KINDS: [string, string][] = Object.entries(EXTRA_KIND_LABEL);

export default function Page() {
  return (
    <>
      <PageHeader title="Activities & Achievements" subtitle="Clubs, projects, work, awards and anything else you can list on an application." />
      <CrudList
        listKey="extras" noun="entry" addLabel="Add entry"
        emptyTitle="Nothing listed yet" emptyBody="Write each activity, achievement or award once here, then reuse it in every application."
        blank={{ name: "", kind: "activity", role: "", organization: "", period: "", hours: "", description: "" }}
        filter={{ key: "kind", label: "Type", options: KINDS }}
        fields={[
          { key: "name", label: "Name", kind: "text", required: true, full: true, placeholder: "e.g. Debate Society" },
          { key: "kind", label: "Type", kind: "select", options: KINDS },
          { key: "role", label: "Your role", kind: "text" },
          { key: "organization", label: "Organization", kind: "text" },
          { key: "period", label: "Period", kind: "text", placeholder: "e.g. Grade 10 to 12" },
          { key: "hours", label: "Hours per week", kind: "text" },
          { key: "description", label: "Description", kind: "textarea", rows: 4 },
        ]}
        card={(x) => ({
          title: x.name,
          meta: [x.role, x.organization, x.period, x.hours && `${x.hours} h/week`],
          badge: EXTRA_KIND_LABEL[x.kind],
          body: x.description,
        })}
      />
    </>
  );
}
