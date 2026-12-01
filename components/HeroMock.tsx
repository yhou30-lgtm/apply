"use client";
import { useEffect, useState } from "react";

// Made-up universities and dates, same as the sample table further down the page.
const ROWS = [
  { u: "Example University A", c: "Economics", d: "38 days left" },
  { u: "Example University B", c: "Business and Finance", d: "24 days left" },
  { u: "Example University C", c: "Economics and Finance", d: "9 days left" },
  { u: "Example University D", c: "Business Analytics", d: "3 days left" },
];
const STAGES = [
  { s: "Researching", w: 15, c: "#9A988F" },
  { s: "Preparing", w: 45, c: "#B7791F" },
  { s: "Ready to submit", w: 75, c: "#0A7EA4" },
  { s: "Submitted", w: 100, c: "#2B7A4B" },
];

export function HeroMock() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setTick(2); return; }
    let id: ReturnType<typeof setInterval> | undefined;
    const run = () => { if (!id) id = setInterval(() => setTick((t) => t + 1), 1800); };
    const stop = () => { if (id) { clearInterval(id); id = undefined; } };
    const vis = () => (document.hidden ? stop() : run());
    document.addEventListener("visibilitychange", vis);
    run();
    return () => { stop(); document.removeEventListener("visibilitychange", vis); };
  }, []);
  return (
    <div className="float-slow w-full max-w-md rounded-2xl border border-white/15 bg-white/95 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur" aria-label="Animated sample of the university list">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-ink">My Universities</span>
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-ink">Sample</span>
      </div>
      <ul className="space-y-2.5">
        {ROWS.map((r, i) => {
          const st = STAGES[(tick + i) % STAGES.length];
          return (
            <li key={r.u} className="rounded-xl border border-line bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-medium text-ink">{r.u}</p>
                  <p className="text-[11px] text-muted">{r.c} · {r.d}</p>
                </div>
                <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium text-white transition-colors duration-700" style={{ background: st.c }}>{st.s}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle">
                <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${st.w}%`, background: st.c }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-center text-[11px] text-faint">Made-up universities and dates, for illustration.</p>
    </div>
  );
}
