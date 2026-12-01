import { Card, Empty, PageHeader } from "./ui";

export function ComingSoon({ title, subtitle, body }: { title: string; subtitle: string; body: string }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Card><Empty title="Planned for Phase 2" body={body} /></Card>
    </>
  );
}
