import { useState } from "react";

export function ReasonCard({ n, text }: { n: number; text: string }) {
  const [flipped, setFlipped] = useState(false);
  const hue = (n * 7) % 360;
  return (
    <button
      className={`flip-card aspect-[3/4] w-full ${flipped ? "is-flipped" : ""}`}
      onClick={() => setFlipped((f) => !f)}
      aria-label={`Reason ${n}`}
    >
      <div className="flip-inner h-full">
        <div
          className="flip-face glass-strong text-white"
          style={{ background: `linear-gradient(135deg, hsl(${hue}, 40%, 22% / .6), hsl(${(hue + 40) % 360}, 55%, 12% / .6))` }}
        >
          <div className="flex flex-col items-center">
            <div className="uppercase text-[10px] tracking-[.3em] text-white/50">reason</div>
            <div className="font-display text-4xl sm:text-5xl gradient-text-gold text-glow">#{n}</div>
            <div className="mt-2 text-xs text-white/50">tap to reveal</div>
          </div>
        </div>
        <div className="flip-face flip-back glass-strong">
          <p className="font-hand text-lg sm:text-xl text-white leading-snug">"{text}"</p>
        </div>
      </div>
    </button>
  );
}
