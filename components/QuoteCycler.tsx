"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useStore } from "@/lib/store";
import { DAILY, quotePool, shuffled } from "@/lib/encouragement";

const SHOW_MS = 7000;
const FADE_MS = 600;

/** Cycles through quotes that fit the student's situation, in random order, forever. */
export function QuoteCycler() {
  const { data } = useStore();
  const pool = useMemo(() => quotePool(data), [data]);
  const key = pool.join("|");

  // First render matches the server HTML. Shuffling starts once the page is in the browser.
  const [text, setText] = useState(DAILY[0]);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const hover = useRef(false);
  const queue = useRef<string[]>([]);
  const last = useRef(DAILY[0]);

  const next = () => {
    if (queue.current.length === 0) queue.current = shuffled(pool, last.current);
    const q = queue.current.shift()!;
    last.current = q;
    return q;
  };

  // The situation changed (new pool): start a fresh shuffle.
  useEffect(() => {
    queue.current = [];
    setText(next());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (paused) return;
    let swap: ReturnType<typeof setTimeout>;
    const tick = setInterval(() => {
      if (hover.current || document.hidden) return;
      setVisible(false);
      swap = setTimeout(() => { setText(next()); setVisible(true); }, FADE_MS);
    }, SHOW_MS);
    return () => { clearInterval(tick); clearTimeout(swap); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, key]);

  return (
    <div
      className="group flex items-start gap-3"
      onMouseEnter={() => { hover.current = true; }}
      onMouseLeave={() => { hover.current = false; }}
      onFocus={() => { hover.current = true; }}
      onBlur={() => { hover.current = false; }}
    >
      <p
        className="min-h-[4.75rem] max-w-xl flex-1 text-[17px] leading-relaxed text-ink transition-all ease-out sm:min-h-[3.5rem]"
        style={{ transitionDuration: `${FADE_MS}ms`, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)" }}
        suppressHydrationWarning
      >
        {text}
      </p>
      <button
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Resume changing messages" : "Pause changing messages"}
        className="mt-1 rounded p-1.5 text-faint opacity-60 transition-opacity hover:bg-subtle hover:text-ink focus:opacity-100 group-hover:opacity-100"
      >
        {paused ? <Play size={13} /> : <Pause size={13} />}
      </button>
    </div>
  );
}
