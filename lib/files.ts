import { supabase } from "./supabase";

/**
 * Document files. Signed in: stored privately in the user's Supabase Storage folder.
 * Signed out: stored in this browser's IndexedDB. Both are keyed by the same file id.
 */
const DB = "apply-files";
const STORE = "files";
const BUCKET = "apply-files";
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("This browser does not allow file storage."));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(new Error("Could not open file storage."));
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); resolve(r.result); };
    t.onerror = () => { db.close(); reject(new Error("File storage failed. The file may be too large for this browser.")); };
    t.onabort = t.onerror;
  });
}
const idbPut = (id: string, file: Blob) => tx("readwrite", (s) => s.put(file, id));
const idbGet = (id: string) => tx<Blob | undefined>("readonly", (s) => s.get(id));
const idbDelete = (id: string) => tx("readwrite", (s) => s.delete(id)).catch(() => undefined);

/** While a counsellor works in a student's workspace, files live in the student's folder. */
let owner: string | null = null;
export function setFileOwner(id: string | null) { owner = id; }

async function userId(): Promise<string | null> {
  if (owner) return owner;
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function putFile(id: string, file: Blob): Promise<void> {
  const u = await userId();
  if (u) {
    const { error } = await supabase!.storage.from(BUCKET).upload(`${u}/${id}`, file, { upsert: true, contentType: file.type || "application/octet-stream" });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return;
  }
  await idbPut(id, file);
}

export async function getFile(id: string): Promise<Blob | undefined> {
  const u = await userId();
  if (u) {
    const { data, error } = await supabase!.storage.from(BUCKET).download(`${u}/${id}`);
    if (!error && data) return data;
  }
  return idbGet(id).catch(() => undefined);
}

export async function deleteFile(id: string): Promise<void> {
  const u = await userId();
  if (u) await supabase!.storage.from(BUCKET).remove([`${u}/${id}`]).catch(() => undefined);
  await idbDelete(id);
}

/** Copies files from this browser into the signed-in account. Returns the ids that could not be uploaded. */
export async function uploadLocalFiles(ids: string[], removeLocal: boolean): Promise<string[]> {
  const u = await userId();
  if (!u) return ids;
  const failed: string[] = [];
  for (const id of ids) {
    try {
      const blob = await idbGet(id);
      if (!blob) continue; // nothing local to move
      const { error } = await supabase!.storage.from(BUCKET).upload(`${u}/${id}`, blob, { upsert: true, contentType: blob.type || "application/octet-stream" });
      if (error) throw new Error(error.message);
      if (removeLocal) await idbDelete(id);
    } catch {
      failed.push(id);
    }
  }
  return failed;
}
