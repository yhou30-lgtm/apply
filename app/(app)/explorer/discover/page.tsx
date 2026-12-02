"use client";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { ExplorerList } from "@/components/Explorer";

export default function Page() {
  return (
    <>
      <PageHeader title="Discover" subtitle="Universities you are looking into. APPLY has no built-in university database, so you add them and copy facts from official sites." />
      <a href="https://www.unifrog.org" target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline">
        Find universities on Unifrog <ExternalLink size={13} />
      </a>
      <ExplorerList />
    </>
  );
}
