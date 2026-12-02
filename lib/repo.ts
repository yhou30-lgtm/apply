import type { AppData } from "./types";
import { defaultRows, emptyData } from "./seed";
import { supabase, supabaseConfigured } from "./supabase";

/**
 * Every read and write of user data goes through this interface.
 * LocalRepo keeps data in this browser. SupabaseRepo stores one JSON document per signed-in user.
 */
export interface Repo {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
}

const KEY = "apply.v1";

function normalize(raw: unknown): AppData {
  const base = emptyData();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<AppData>;
  return {
    version: 1,
    profile: { ...base.profile, ...(r.profile ?? {}) },
    universities: r.universities ?? [],
    tasks: r.tasks ?? [],
    deadlines: r.deadlines ?? [],
    activity: r.activity ?? [],
    requirementRows: r.requirementRows ?? defaultRows(),
    requirementCells: r.requirementCells ?? [],
    documents: r.documents ?? [],
    offers: r.offers ?? [],
    essays: r.essays ?? [],
    extras: r.extras ?? [],
    recs: r.recs ?? [],
    scores: r.scores ?? [],
    explorer: r.explorer ?? [],
    notes: r.notes ?? [],
    guideNotes: r.guideNotes ?? {},
  };
}

export const localRepo: Repo = {
  async load() {
    try {
      const s = localStorage.getItem(KEY);
      return s ? normalize(JSON.parse(s)) : emptyData();
    } catch {
      return emptyData();
    }
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
};

export const supabaseRepo: Repo = {
  async load() {
    const sb = supabase!;
    const { data: sess } = await sb.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return emptyData();
    const { data, error } = await sb.from("apply_workspaces").select("data").eq("user_id", uid).maybeSingle();
    if (error) throw new Error(error.message);
    return normalize(data?.data);
  },
  async save(d) {
    const sb = supabase!;
    const { data: sess } = await sb.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    const { error } = await sb.from("apply_workspaces").upsert({ user_id: uid, data: d, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
  },
};

export interface Row { data: AppData; stamp: string | null }
export type SaveResult = { ok: true; stamp: string } | { ok: false; conflict: true };

/** Read one workspace row (your own, or a connected student's) with its version stamp. */
export async function loadRow(uid: string): Promise<Row> {
  const { data, error } = await supabase!.from("apply_workspaces").select("data, updated_at").eq("user_id", uid).maybeSingle();
  if (error) throw new Error(error.message);
  return { data: normalize(data?.data), stamp: (data?.updated_at as string | undefined) ?? null };
}
/** Just the version stamp, to notice changes made by the other person. */
export async function peekStamp(uid: string): Promise<string | null> {
  const { data, error } = await supabase!.from("apply_workspaces").select("updated_at").eq("user_id", uid).maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.updated_at as string | undefined) ?? null;
}
/**
 * Save only if nobody else changed the row since we read it. A conflict means the other person
 * (student or counsellor) saved first, so the caller reloads instead of overwriting their work.
 */
export async function saveRow(uid: string, d: AppData, stamp: string | null): Promise<SaveResult> {
  const sb = supabase!;
  const now = new Date().toISOString();
  if (stamp === null) {
    const { data, error } = await sb.from("apply_workspaces").insert({ user_id: uid, data: d, updated_at: now }).select("updated_at");
    if (error) { if (error.code === "23505") return { ok: false, conflict: true }; throw new Error(error.message); }
    return { ok: true, stamp: data?.[0]?.updated_at ?? now };
  }
  const { data, error } = await sb.from("apply_workspaces").update({ data: d, updated_at: now }).eq("user_id", uid).eq("updated_at", stamp).select("updated_at");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) return { ok: false, conflict: true };
  return { ok: true, stamp: data[0].updated_at };
}

export const repo: Repo = supabaseConfigured ? supabaseRepo : localRepo;
