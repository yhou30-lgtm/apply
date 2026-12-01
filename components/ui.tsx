"use client";
import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Check, X } from "lucide-react";
import type { Priority, Status } from "@/lib/types";
import { usePathname } from "next/navigation";
import { PRIORITY_LABEL, STATUS_LABEL } from "@/lib/types";
import { sectionFor } from "@/lib/sections";
import { countdown, urgency, type Urgency } from "@/lib/dates";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent/40";
const btnVariant = {
  primary: "bg-accent text-white hover:bg-accent-ink px-3 h-8",
  secondary: "bg-surface border border-line text-ink hover:bg-subtle px-3 h-8",
  ghost: "text-muted hover:bg-subtle hover:text-ink px-2 h-8",
  danger: "bg-surface border border-line text-danger hover:bg-danger-soft px-3 h-8",
};
export function Button({ variant = "secondary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof btnVariant }) {
  return <button {...p} className={cx(btnBase, btnVariant[variant], className)} />;
}

const field =
  "rounded-md border border-line bg-surface px-2.5 text-[13px] text-ink placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15";
export function Input(p: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={cx(field, !/(^|\s)w-/.test(p.className ?? "") && "w-full", "h-8", p.className)} />;
}
export function Select(p: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={cx(field, !/(^|\s)w-/.test(p.className ?? "") && "w-full", "h-8 pr-6", p.className)} />;
}
export function Textarea(p: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cx(field, "w-full py-2 min-h-[84px] resize-y", p.className)} />;
}
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-faint">{hint}</span>}
    </label>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx("rounded-lg border border-line bg-surface shadow-card", className)}>{children}</section>;
}
export function SectionHeader({ title, action, count }: { title: string; action?: ReactNode; count?: number }) {
  return (
    <div className="flex items-center justify-between border-b border-line px-4 py-3">
      <h2 className="text-[13px] font-semibold text-ink">
        {title}
        {count !== undefined && <span className="ml-2 font-normal text-faint">{count}</span>}
      </h2>
      {action}
    </div>
  );
}
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  const sec = sectionFor(usePathname());
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {sec && <span aria-hidden className="mb-2 block h-1 w-9 rounded-full" style={{ background: sec.color }} />}
        <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <p className="text-[13px] font-medium text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[13px] text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const statusTone: Record<Status, string> = {
  researching: "bg-subtle text-muted",
  preparing: "bg-accent-soft text-accent-ink",
  ready: "bg-warn-soft text-warn",
  submitted: "bg-ink text-white",
  interview: "bg-accent-soft text-accent-ink",
  offer: "bg-ok-soft text-ok",
  rejected: "bg-danger-soft text-danger",
  withdrawn: "bg-subtle text-faint",
};
export function StatusBadge({ status }: { status: Status }) {
  return <span className={cx("inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium", statusTone[status])}>{STATUS_LABEL[status]}</span>;
}
const prioDot: Record<Priority, string> = { high: "bg-danger", medium: "bg-warn", low: "bg-faint" };
export function PriorityTag({ priority }: { priority: Priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
      <span className={cx("h-1.5 w-1.5 rounded-full", prioDot[priority])} />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
export function Pill({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded bg-subtle px-1.5 py-0.5 text-[11px] text-muted">{children}</span>;
}

export const urgencyText: Record<Urgency, string> = {
  overdue: "text-danger", urgent: "text-danger", soon: "text-warn", normal: "text-muted", done: "text-ok",
};
export const urgencyBg: Record<Urgency, string> = {
  overdue: "bg-danger-soft text-danger", urgent: "bg-danger-soft text-danger",
  soon: "bg-warn-soft text-warn", normal: "bg-subtle text-muted", done: "bg-ok-soft text-ok",
};
export const urgencyBar: Record<Urgency, string> = {
  overdue: "bg-danger", urgent: "bg-danger", soon: "bg-warn", normal: "bg-line", done: "bg-ok",
};
export function Countdown({ date, completed }: { date: string; completed?: boolean }) {
  const u = urgency(date, completed);
  return (
    <span suppressHydrationWarning className={cx("whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-medium", urgencyBg[u])}>
      {completed ? "Done" : countdown(date)}
    </span>
  );
}

export function Progress({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-subtle">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] tabular-nums text-faint">{total ? `${done}/${total}` : "No tasks"}</span>
    </div>
  );
}

export function Check_({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button" role="checkbox" aria-checked={checked} aria-label={label} onClick={onChange}
      className={cx("flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked ? "border-ok bg-ok text-white" : "border-faint/60 bg-surface hover:border-ink")}
    >
      {checked && <Check size={11} strokeWidth={3} />}
    </button>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/30 p-4 sm:py-12" onMouseDown={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label={title}
        className={cx("w-full rounded-lg border border-line bg-surface shadow-pop", wide ? "max-w-xl" : "max-w-md")}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-[14px] font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-muted hover:bg-subtle"><X size={15} /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="inline-flex rounded-md border border-line bg-subtle p-0.5">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={cx("rounded px-2.5 py-1 text-[12px] font-medium transition-colors",
            value === o.value ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
