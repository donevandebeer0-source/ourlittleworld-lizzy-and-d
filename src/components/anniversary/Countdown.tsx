import { useEffect, useState } from "react";
import { ANNIVERSARY_START } from "@/lib/anniversary-data";

function diff(from: Date) {
  const now = new Date().getTime();
  const start = from.getTime();
  const ms = Math.max(0, now - start);
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const mins = Math.floor((ms % 3_600_000) / 60_000);
  const secs = Math.floor((ms % 60_000) / 1_000);
  return { days, hours, mins, secs };
}

export default function Countdown() {
  const [t, setT] = useState(() => diff(new Date(ANNIVERSARY_START)));
  useEffect(() => {
    const id = setInterval(() => setT(diff(new Date(ANNIVERSARY_START))), 1000);
    return () => clearInterval(id);
  }, []);
  const items = [
    { l: "days", v: t.days },
    { l: "hours", v: t.hours },
    { l: "minutes", v: t.mins },
    { l: "seconds", v: t.secs },
  ];
  return (
    <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto">
      {items.map((it) => (
        <div key={it.l} className="glass rounded-2xl px-2 py-4 sm:px-4 sm:py-5 text-center">
          <div className="font-display text-3xl sm:text-5xl gradient-text-gold text-glow tabular-nums">
            {it.l === "minutes" ? String(it.v).padStart(3, "0") : it.l === "seconds" ? String(it.v) : String(it.v).padStart(2, "0")}
          </div>
          <div className="mt-1 uppercase tracking-[.25em] text-[10px] sm:text-xs text-white/60">{it.l}</div>
        </div>
      ))}
    </div>
  );
}
