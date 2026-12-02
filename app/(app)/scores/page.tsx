"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { CrudList } from "@/components/CrudList";
import { SCORE_KIND_LABEL } from "@/lib/types";
import { fmtDate } from "@/lib/dates";

const KINDS: [string, string][] = Object.entries(SCORE_KIND_LABEL);

export default function Page() {
  return (
    <>
      <PageHeader title="Test Scores & Academic Records" subtitle="IELTS, TOEFL, SAT, ACT, AP and IB results, predicted grades and transcripts." />
      <CrudList
        listKey="scores" noun="score" addLabel="Add score or record"
        emptyTitle="No scores or records yet" emptyBody="Add each test result or academic record with its date, so you always know what to report."
        blank={{ kind: "test", name: "", score: "", date: "", notes: "" }}
        filter={{ key: "kind", label: "Type", options: KINDS }}
        fields={[
          { key: "name", label: "Name", kind: "text", required: true, placeholder: "e.g. IELTS Academic" },
          { key: "kind", label: "Type", kind: "select", options: KINDS },
          { key: "score", label: "Score or grade", kind: "text", placeholder: "e.g. 7.5" },
          { key: "date", label: "Date", kind: "date" },
          { key: "notes", label: "Notes", kind: "textarea", rows: 3 },
        ]}
        card={(s) => ({
          title: s.name,
          meta: [s.score && `Score: ${s.score}`, s.date && fmtDate(s.date)],
          badge: SCORE_KIND_LABEL[s.kind],
          body: s.notes,
        })}
      />
      <Link href="/documents" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline">
        Looking for files and versions? Open the document vault <ArrowRight size={13} />
      </Link>
    </>
  );
}
