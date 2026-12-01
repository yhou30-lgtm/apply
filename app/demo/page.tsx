import Link from "next/link";
import type { Metadata } from "next";
import { StoreProvider } from "@/lib/store";
import { demoContent, emptyProfile } from "@/lib/seed";
import type { AppData } from "@/lib/types";
import Overview from "../(app)/overview/page";
import Universities from "../(app)/universities/page";
import Tasks from "../(app)/tasks/page";

export const metadata: Metadata = { title: "APPLY demo (static preview)" };

export default function Demo() {
  let n = 0;
  const content = demoContent(() => `demo-${++n}`);
  const data: AppData = {
    version: 1,
    profile: { ...emptyProfile, name: "Demo student", curriculum: "A-Level", entryYear: "2027", onboarded: true },
    ...content,
    activity: [],
  };
  return (
    <StoreProvider initial={data}>
      <div className="min-h-screen">
        <div className="border-b border-line bg-warn-soft px-4 py-2 text-[12px] text-warn sm:px-8">
          Static preview of APPLY with fictional demo data. University names are real, but every date, course and task is invented and is not admissions information. Countdowns are as of the last site build.
          {" "}<Link href="/overview" className="font-medium underline">Open the real app</Link>
        </div>
        <main className="mx-auto max-w-6xl space-y-14 px-4 py-8 sm:px-8">
          <section aria-label="Overview"><Overview /></section>
          <section aria-label="My Universities"><Universities /></section>
          <section aria-label="Tasks and Checklist"><Tasks /></section>
        </main>
      </div>
    </StoreProvider>
  );
}
