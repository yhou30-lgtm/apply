"use client";
import Link from "next/link";
import { PageHeader, Card, Empty, Countdown } from "@/components/ui";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/dates";

export default function Page() {
  const { data } = useStore();
  const list = data.explorer.filter((x) => x.shortlisted);
  const rows: [string, (x: (typeof list)[number]) => React.ReactNode][] = [
    ["Country", (x) => x.country || "-"],
    ["Course", (x) => x.course || "-"],
    ["Application deadline", (x) => (x.deadline ? <span className="flex flex-wrap items-center gap-2">{fmtDate(x.deadline)}<Countdown date={x.deadline} /></span> : "-")],
    ["Tuition and costs", (x) => x.cost || "-"],
    ["Official page", (x) => (x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Open</a> : "-")],
    ["Notes", (x) => <span className="whitespace-pre-wrap">{x.notes || "-"}</span>],
  ];
  return (
    <>
      <PageHeader title="Compare" subtitle="Your shortlisted universities side by side. Edit the details in Discover." />
      {list.length < 2 ? (
        <Card><Empty title={list.length === 0 ? "Nothing to compare yet" : "Shortlist one more university"} body="Comparing needs at least two starred universities."
          action={<Link href="/explorer/discover" className="text-[13px] font-medium text-accent hover:underline">Go to Discover</Link>} /></Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-line">
                <th className="w-40 px-4 py-3" />
                {list.map((x) => <th key={x.id} className="px-3 py-3 text-[14px] font-semibold">{x.name}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(([label, cell]) => (
                <tr key={label} className="align-top">
                  <th className="px-4 py-2.5 text-[12px] font-medium text-muted">{label}</th>
                  {list.map((x) => <td key={x.id} className="px-3 py-2.5">{cell(x)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
