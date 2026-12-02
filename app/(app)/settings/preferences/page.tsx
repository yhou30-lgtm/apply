"use client";
import { Card, PageHeader, SectionHeader, Segmented } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Page() {
  const { data, saveProfile } = useStore();
  const p = data.profile;
  return (
    <>
      <PageHeader title="Preferences" />
      <div className="max-w-2xl space-y-6">
        <Card>
          <SectionHeader title="Home page" />
          <label className="flex items-start gap-2 p-4 text-[13px]">
            <input type="checkbox" className="mt-0.5" checked={p.showQuotes !== false} onChange={(e) => saveProfile({ showQuotes: e.target.checked })} />
            <span>Show encouraging quotes on the Home page</span>
          </label>
        </Card>
        <Card>
          <SectionHeader title="Calendar" />
          <div className="space-y-2 p-4 text-[13px]">
            <p className="text-muted">The view the Calendar opens in.</p>
            <Segmented value={p.calendarView ?? "month"} onChange={(v) => saveProfile({ calendarView: v })}
              options={[{ value: "month", label: "Month" }, { value: "list", label: "List" }, { value: "upcoming", label: "Upcoming" }]} />
          </div>
        </Card>
      </div>
    </>
  );
}
