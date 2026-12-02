"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Settings is now split into Profile, Preferences and Data & Backup. */
export default function Settings() {
  const router = useRouter();
  useEffect(() => { router.replace("/settings/profile"); }, [router]);
  return null;
}
