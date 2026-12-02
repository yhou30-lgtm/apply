import { supabase } from "./supabase";

export type Role = "student" | "counsellor";
export interface MyProfile { role: Role; student_code: string | null; display_name: string; email: string }
export interface Link {
  conn_id: string; other_id: string; other_name: string; other_email: string; other_code: string | null;
  status: "pending" | "approved"; created_at: string;
}

export async function fetchMyProfile(uid: string): Promise<MyProfile | null> {
  const { data, error } = await supabase!.from("apply_profiles").select("role, student_code, display_name, email").eq("user_id", uid).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as MyProfile | null) ?? null;
}
export async function listLinks(): Promise<Link[]> {
  const { data, error } = await supabase!.rpc("apply_list_connections");
  if (error) throw new Error(error.message);
  return (data ?? []) as Link[];
}
export async function requestConnection(code: string): Promise<"sent" | "exists" | "not_found" | "not_counsellor"> {
  const { data, error } = await supabase!.rpc("apply_request_connection", { p_code: code });
  if (error) throw new Error(error.message);
  return data as "sent" | "exists" | "not_found" | "not_counsellor";
}
export async function approveLink(id: string): Promise<void> {
  const { error } = await supabase!.rpc("apply_approve_connection", { p_id: id });
  if (error) throw new Error(error.message);
}
export async function removeLink(id: string): Promise<void> {
  const { error } = await supabase!.rpc("apply_remove_connection", { p_id: id });
  if (error) throw new Error(error.message);
}
