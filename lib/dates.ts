const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
export function today(): string { return toISO(new Date()); }
export function parse(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(s: string, n: number): string {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
/** Whole days from today to s. Negative means overdue. */
export function daysUntil(s: string): number {
  const ms = parse(s).getTime() - parse(today()).getTime();
  return Math.round(ms / 86400000);
}
export function fmtDate(s: string): string {
  if (!s) return "No date";
  const d = parse(s);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
export function fmtShort(s: string): string {
  if (!s) return "";
  const d = parse(s);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
export function countdown(s: string): string {
  if (!s) return "";
  const n = daysUntil(s);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "1 day overdue";
  if (n < 0) return `${-n} days overdue`;
  return `${n} days left`;
}
export type Urgency = "overdue" | "urgent" | "soon" | "normal" | "done";
export function urgency(s: string, completed = false): Urgency {
  if (completed) return "done";
  if (!s) return "normal";
  const n = daysUntil(s);
  if (n < 0) return "overdue";
  if (n <= 3) return "urgent";
  if (n <= 14) return "soon";
  return "normal";
}
export function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d}d ago`;
}
export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
}
