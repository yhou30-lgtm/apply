"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { supabaseConfigured } from "@/lib/supabase";

const primary = "rounded-md bg-accent px-4 py-2 text-[13px] font-medium text-white hover:bg-accent-ink";
const secondary = "rounded-md border border-line bg-surface px-4 py-2 text-[13px] font-medium hover:bg-subtle";

export function HomeButtons() {
  const { user } = useStore();
  if (user) return <Link href="/home" className={primary}>Go to your home</Link>;
  if (!supabaseConfigured) {
    return (
      <>
        <Link href="/onboarding" className={primary}>Set up my workspace</Link>
        <Link href="/home" className={secondary}>Open the app</Link>
      </>
    );
  }
  return (
    <>
      <Link href="/signup" className={primary}>Create a free account</Link>
      <Link href="/login" className={secondary}>Sign in</Link>
      <Link href="/home" className={secondary}>Try it without an account</Link>
    </>
  );
}
