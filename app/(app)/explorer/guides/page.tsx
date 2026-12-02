"use client";
import { PageHeader, Card, SectionHeader, Textarea } from "@/components/ui";
import { useStore } from "@/lib/store";
import { COUNTRIES } from "@/lib/types";
import { ExternalLink } from "lucide-react";

// Official sites only. No admissions facts are stated here: look them up on each university's own page.
const LINKS: Record<string, { label: string; url: string }[]> = {
  "United Kingdom": [{ label: "UCAS", url: "https://www.ucas.com" }],
  "United States": [{ label: "Common App", url: "https://www.commonapp.org" }],
  "Hong Kong": [{ label: "JUPAS", url: "https://www.jupas.edu.hk" }],
  Canada: [{ label: "OUAC (Ontario universities)", url: "https://www.ouac.on.ca" }],
  Australia: [{ label: "UAC (NSW and ACT)", url: "https://www.uac.edu.au" }],
  Singapore: [],
};
const LOOK_UP = [
  "How to apply: a central platform or each university's own portal",
  "Application deadlines and whether there are early rounds",
  "Required tests and the minimum scores for your curriculum",
  "English language requirement and accepted tests",
  "Which documents are needed and in what format",
  "Fees: application, tuition and living costs",
  "Scholarships for international students",
  "Student visa steps once you hold an offer",
];

export default function Page() {
  const { data, setGuideNote } = useStore();
  const order = [...data.profile.countries.filter((c) => c !== "Other"), ...COUNTRIES.filter((c) => c !== "Other" && !data.profile.countries.includes(c))];
  return (
    <>
      <PageHeader title="Country & Application Guides" subtitle="Where to start for each country, what to look up, and a place for your own notes. Rules change, so always confirm on the official site." />
      <div className="space-y-5">
        {order.map((c) => (
          <Card key={c}>
            <SectionHeader title={c} />
            <div className="space-y-4 p-4 text-[13px]">
              <div>
                <p className="mb-1 text-[12px] font-medium text-muted">Official application sites</p>
                {(LINKS[c] ?? []).length > 0 ? (
                  <ul className="space-y-1">
                    {LINKS[c].map((l) => (
                      <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">{l.label}<ExternalLink size={12} /></a></li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">No single platform listed here. Check each university&apos;s own admissions page for how to apply.</p>
                )}
              </div>
              <div>
                <p className="mb-1 text-[12px] font-medium text-muted">Look up on each university&apos;s official site</p>
                <ul className="list-disc space-y-0.5 pl-5 text-muted">{LOOK_UP.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-muted">Your notes for {c}</span>
                <Textarea value={data.guideNotes[c] ?? ""} onChange={(e) => setGuideNote(c, e.target.value)} placeholder="What you have learned, with links to where you read it" />
              </label>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
