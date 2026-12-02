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

export const repo: Repo = supabaseConfigured ? supabaseRepo : localRepo;
