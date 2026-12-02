"use client";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { CrudList, type FieldSpec } from "./CrudList";
import { useStore } from "@/lib/store";
import { COUNTRIES, type ExplorerItem } from "@/lib/types";
import { fmtDate } from "@/lib/dates";
import { cx } from "./ui";

const FIELDS: FieldSpec[] = [
  { key: "name", label: "University", kind: "text", required: true, full: true, placeholder: "e.g. University of Edinburgh" },
  { key: "country", label: "Country", kind: "select", options: [["", "Not set"], ...COUNTRIES.map((c) => [c, c] as [string, string])] },
  { key: "course", label: "Course", kind: "text" },
  { key: "deadline", label: "Application deadline", kind: "date" },
  { key: "cost", label: "Tuition and costs", kind: "text", placeholder: "Copy from the official site" },
  { key: "url", label: "Official page", kind: "url", full: true, placeholder: "https://" },
  { key: "notes", label: "Notes", kind: "textarea", rows: 4 },
];
const BLANK: Omit<ExplorerItem, "id"> = { name: "", country: "", course: "", url: "", deadline: "", cost: "", notes: "", shortlisted: false };

/** Discover lists every university you are looking at. Shortlist shows only the starred ones. */
export function ExplorerList({ shortlistOnly }: { shortlistOnly?: boolean }) {
  const { data, updateItem, addUniversity } = useStore();
  const hasUni = (name: string) => data.universities.some((u) => u.name.trim().toLowerCase() === name.trim().toLowerCase());
  return (
    <CrudList
      listKey="explorer" noun="university" addLabel="Add university" hideAdd={shortlistOnly}
      only={shortlistOnly ? (x) => x.shortlisted : undefined}
      emptyTitle={shortlistOnly ? "Your shortlist is empty" : "No universities yet"}
      emptyBody={shortlistOnly ? "Star a university in Discover and it appears here." : "Add universities you want to look into. Copy facts such as deadlines and costs from each official site, then star the ones you like."}
      blank={BLANK} fields={FIELDS}
      filter={{ key: "country", label: "Country", options: COUNTRIES.map((c) => [c, c]) }}
      card={(x) => ({
        title: x.name,
        meta: [x.country, x.course, x.deadline && `deadline ${fmtDate(x.deadline)}`, x.cost],
        body: x.notes,
      })}
      actions={(x) => (
        <>
          {x.url && <a href={x.url} target="_blank" rel="noopener noreferrer" className="rounded px-1.5 py-1 text-[12px] text-accent hover:underline">Official page</a>}
          {hasUni(x.name) ? (
            <Link href="/universities" className="rounded px-1.5 py-1 text-[12px] text-muted hover:underline">In My Universities</Link>
          ) : (
            <button onClick={() => addUniversity({ name: x.name, country: x.country, course: x.course, platform: "", deadline: x.deadline, status: "researching", priority: "medium", notes: x.notes })}
              className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[12px] text-accent hover:underline"><Plus size={12} />My Universities</button>
          )}
          <button onClick={() => updateItem("explorer", x.id, { shortlisted: !x.shortlisted })} aria-pressed={x.shortlisted} aria-label={x.shortlisted ? "Remove from shortlist" : "Add to shortlist"}
            className={cx("rounded p-1.5 hover:bg-subtle", x.shortlisted ? "text-amber" : "text-muted")}>
            <Star size={15} fill={x.shortlisted ? "currentColor" : "none"} />
          </button>
        </>
      )}
    />
  );
}
