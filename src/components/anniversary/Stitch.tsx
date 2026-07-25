import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Photo } from "@/lib/use-images";
import { PhotoTile } from "./PhotoTile";

/* ============================================================
   Cute Stitch character — bottom-right.
   Click to throw 5–10 random photos/notes with springy physics.
   ============================================================ */

type FlyKind = "photo" | "note" | "heart" | "flower" | "iloveyou" | "quote";

type FlyItem = {
  id: number;
  kind: FlyKind;
  photo?: Photo;
  text?: string;
  // final resting spot (viewport coords, top-left of item)
  tx: number;
  ty: number;
  rot: number;
  scale: number;
  delay: number;
  born: number;
};

const NOTES = [
  "you are my favorite person",
  "thank you for being you",
  "i'd choose you again",
  "you make the world softer",
  "forever isn't long enough",
  "still obsessed with you",
  "my whole heart. always.",
  "you're my home",
];
const QUOTES = [
  "\"in a sea of people, my eyes will always search for you.\"",
  "\"i love you more than yesterday, less than tomorrow.\"",
  "\"you are the poem i never knew how to write.\"",
  "\"every love song makes sense now.\"",
];
const ILOVEYOUS = ["I love you", "te amo", "je t'aime", "ti amo", "ich liebe dich", "みんな 愛してる"];

function rand(a: number, b: number) { return a + Math.random() * (b - a); }
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

/* ---------- Stitch SVG ---------- */
function StitchSvg({ blinking, excited }: { blinking: boolean; excited: boolean }) {
  return (
    <svg viewBox="0 0 200 220" className={`w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.55)] ${excited ? "animate-[stitch-jump_0.9s_cubic-bezier(.2,.8,.2,1)]" : "animate-[stitch-sway_5s_ease-in-out_infinite]"}`}>
      <defs>
        <radialGradient id="body" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#7ec7f0" />
          <stop offset="60%" stopColor="#3a8fd0" />
          <stop offset="100%" stopColor="#1f5fa3" />
        </radialGradient>
        <radialGradient id="belly" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#c8e7fb" />
          <stop offset="100%" stopColor="#7fb8e0" />
        </radialGradient>
      </defs>
      {/* ears */}
      <path d="M40 55 Q20 15 55 30 Q60 55 55 70 Z" fill="url(#body)" />
      <path d="M160 55 Q180 15 145 30 Q140 55 145 70 Z" fill="url(#body)" />
      {/* head+body */}
      <ellipse cx="100" cy="115" rx="75" ry="85" fill="url(#body)" />
      {/* belly */}
      <ellipse cx="100" cy="145" rx="45" ry="50" fill="url(#belly)" />
      {/* inner ears */}
      <path d="M45 50 Q38 30 52 38 Q54 52 50 60 Z" fill="#e9a8c9" opacity=".8" />
      <path d="M155 50 Q162 30 148 38 Q146 52 150 60 Z" fill="#e9a8c9" opacity=".8" />
      {/* eyes */}
      <ellipse cx="75" cy="100" rx="12" ry={blinking ? 1.5 : 14} fill="#111" />
      <ellipse cx="125" cy="100" rx="12" ry={blinking ? 1.5 : 14} fill="#111" />
      {!blinking && (
        <>
          <circle cx="79" cy="96" r="4" fill="#fff" />
          <circle cx="129" cy="96" r="4" fill="#fff" />
        </>
      )}
      {/* nose */}
      <ellipse cx="100" cy="122" rx="7" ry="5" fill="#111" />
      {/* mouth */}
      {excited ? (
        <path d="M80 138 Q100 165 120 138 Q100 152 80 138 Z" fill="#8a1a2b" />
      ) : (
        <path d="M85 135 Q100 148 115 135" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* cheeks */}
      <circle cx="62" cy="128" r="7" fill="#f3a7c1" opacity=".55" />
      <circle cx="138" cy="128" r="7" fill="#f3a7c1" opacity=".55" />
      {/* arm wave */}
      <g style={{ transformOrigin: "35px 145px" }} className={excited ? "animate-[stitch-wave_0.6s_ease-in-out_2]" : ""}>
        <ellipse cx="30" cy="150" rx="16" ry="22" fill="url(#body)" />
      </g>
      <ellipse cx="170" cy="150" rx="16" ry="22" fill="url(#body)" />
    </svg>
  );
}

/* ---------- Sparkles ---------- */
function Sparkles({ show, originX, originY }: { show: boolean; originX: number; originY: number }) {
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[95]">
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2 + Math.random();
        const dist = 60 + Math.random() * 120;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        return (
          <span
            key={i}
            className="absolute block"
            style={{
              left: originX,
              top: originY,
              width: 8, height: 8,
              borderRadius: "50%",
              background: "radial-gradient(circle, #fff, rgba(255,220,150,0) 70%)",
              boxShadow: "0 0 12px #ffd48a, 0 0 24px #ff9ec7",
              animation: `sparkle-out 900ms cubic-bezier(.2,.8,.2,1) forwards`,
              // @ts-ignore
              "--dx": `${dx}px`, "--dy": `${dy}px`,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

/* ---------- Scattered item ---------- */
function ScatteredItem({
  item, originX, originY, onClickPhoto, onDismiss,
}: {
  item: FlyItem;
  originX: number;
  originY: number;
  onClickPhoto: (p: Photo) => void;
  onDismiss: (id: number) => void;
}) {
  const [placed, setPlaced] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setPlaced(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const style: React.CSSProperties = {
    position: "fixed",
    left: 0, top: 0,
    transform: placed
      ? `translate(${item.tx}px, ${item.ty}px) rotate(${item.rot}deg) scale(${item.scale})`
      : `translate(${originX - 40}px, ${originY - 40}px) rotate(0deg) scale(0.4)`,
    transition: `transform 900ms cubic-bezier(.2,1.4,.3,1) ${item.delay}ms, opacity 500ms ease ${item.delay}ms`,
    opacity: placed ? 1 : 0,
    zIndex: 90,
    willChange: "transform, opacity",
  };

  const isPhoto = item.kind === "photo" && item.photo;

  return (
    <div style={style}>
      {isPhoto ? (
        <button
          onClick={(e) => { e.stopPropagation(); onClickPhoto(item.photo!); }}
          className="polaroid rounded-md block w-[160px] sm:w-[200px] hover:scale-105 transition-transform"
          style={{ boxShadow: "0 25px 40px -15px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.4)" }}
        >
          <div className="w-full aspect-square overflow-hidden rounded-sm">
            <PhotoTile photo={item.photo!} className="h-full w-full" />
          </div>
          <div className="font-hand text-lg text-center mt-1 truncate px-1">{item.photo!.caption ?? "us"}</div>
        </button>
      ) : (
        <div
          onClick={(e) => { e.stopPropagation(); onDismiss(item.id); }}
          className="cursor-pointer select-none"
        >
          {item.kind === "heart" && (
            <div className="text-6xl" style={{ filter: "drop-shadow(0 0 18px rgba(255,120,160,.8))" }}>💖</div>
          )}
          {item.kind === "flower" && (
            <div className="text-6xl" style={{ filter: "drop-shadow(0 0 18px rgba(255,180,220,.8))" }}>🌸</div>
          )}
          {item.kind === "iloveyou" && (
            <div className="glass-strong rounded-2xl px-4 py-2 font-hand text-2xl text-white text-rose-glow whitespace-nowrap">
              {item.text}
            </div>
          )}
          {(item.kind === "note" || item.kind === "quote") && (
            <div className="paper rounded-lg px-4 py-3 max-w-[240px] font-hand text-xl leading-snug">
              {item.text}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Fullscreen viewer ---------- */
function PhotoViewer({ photo, onClose }: { photo: Photo | null; onClose: () => void }) {
  useEffect(() => {
    if (!photo) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [photo, onClose]);
  if (!photo) return null;
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-xl grid place-items-center animate-fade-in"
    >
      <div
        className="max-w-[92vw] max-h-[88vh] aspect-[3/2] w-[min(1100px,92vw)] overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <PhotoTile photo={photo} className="h-full w-full" loading="eager" />
      </div>
      <button
        onClick={onClose}
        className="absolute top-6 right-6 glass rounded-full w-11 h-11 grid place-items-center text-white/90 hover:scale-110 transition"
        aria-label="Close"
      >✕</button>
    </div>
  );
}

/* ============================================================
   MAIN
   ============================================================ */
export default function Stitch({ photos }: { photos: Photo[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [blink, setBlink] = useState(false);
  const [excited, setExcited] = useState(false);
  const [items, setItems] = useState<FlyItem[]>([]);
  const [sparkleAt, setSparkleAt] = useState<{ x: number; y: number } | null>(null);
  const [viewer, setViewer] = useState<Photo | null>(null);
  const nextId = useRef(1);
  const clearTimer = useRef<number | null>(null);

  // Blink loop
  useEffect(() => {
    let alive = true;
    function loop() {
      if (!alive) return;
      setBlink(true);
      setTimeout(() => { if (alive) setBlink(false); }, 140);
      setTimeout(loop, 2200 + Math.random() * 3000);
    }
    const t = setTimeout(loop, 1500);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  const realPhotos = useMemo(() => photos.filter((p) => !p.placeholder && p.src), [photos]);

  const scheduleClear = useCallback(() => {
    if (clearTimer.current) window.clearTimeout(clearTimer.current);
    clearTimer.current = window.setTimeout(() => {
      setItems([]);
    }, 20000);
  }, []);

  const dismissItem = useCallback((id: number) => {
    setItems((arr) => arr.filter((x) => x.id !== id));
  }, []);

  const throwStuff = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    setSparkleAt({ x: originX, y: originY });
    setExcited(true);
    setTimeout(() => setExcited(false), 900);
    setTimeout(() => setSparkleAt(null), 950);

    const count = Math.floor(rand(5, 11)); // 5..10
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 100;
    const newItems: FlyItem[] = [];

    for (let i = 0; i < count; i++) {
      // 70% photo when available, else notes
      const roll = Math.random();
      let kind: FlyKind;
      if (realPhotos.length > 0 && roll < 0.7) kind = "photo";
      else {
        const surprises: FlyKind[] = ["note", "iloveyou", "quote", "heart", "flower"];
        kind = pick(surprises);
      }

      let text: string | undefined;
      let photo: Photo | undefined;
      if (kind === "photo") photo = pick(realPhotos);
      else if (kind === "note") text = pick(NOTES);
      else if (kind === "quote") text = pick(QUOTES);
      else if (kind === "iloveyou") text = pick(ILOVEYOUS);

      // random target across viewport, keep away from edges
      const tx = rand(pad, Math.max(pad + 1, vw - pad - 200));
      const ty = rand(pad, Math.max(pad + 1, vh - pad - 240));

      newItems.push({
        id: nextId.current++,
        kind,
        photo,
        text,
        tx,
        ty,
        rot: rand(-18, 18),
        scale: rand(0.85, 1.1),
        delay: i * 60 + Math.random() * 80,
        born: Date.now(),
      });
    }

    setItems(newItems);
    scheduleClear();
  }, [realPhotos, scheduleClear]);

  // Cleanup on unmount
  useEffect(() => () => { if (clearTimer.current) window.clearTimeout(clearTimer.current); }, []);

  const origin = containerRef.current?.getBoundingClientRect();
  const ox = origin ? origin.left + origin.width / 2 : window.innerWidth - 60;
  const oy = origin ? origin.top + origin.height / 2 : window.innerHeight - 60;

  return (
    <>
      {/* Scattered items overlay */}
      {items.map((item) => (
        <ScatteredItem
          key={item.id}
          item={item}
          originX={ox}
          originY={oy}
          onClickPhoto={(p) => setViewer(p)}
          onDismiss={dismissItem}
        />
      ))}

      {/* Sparkles */}
      {sparkleAt && <Sparkles show originX={sparkleAt.x} originY={sparkleAt.y} />}

      {/* Fullscreen viewer */}
      <PhotoViewer photo={viewer} onClose={() => setViewer(null)} />

      {/* Stitch button */}
      <button
        ref={containerRef as any}
        onClick={throwStuff}
        aria-label="Stitch — tap for a memory surprise"
        className="fixed bottom-4 right-4 z-50 w-24 h-24 sm:w-28 sm:h-28 grid place-items-center rounded-full transition-transform duration-300 hover:scale-110 active:scale-95 group"
        style={{ filter: "drop-shadow(0 12px 30px rgba(0,0,0,.55))" }}
      >
        <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition"
             style={{ background: "radial-gradient(circle, rgba(255,180,220,.35), transparent 70%)" }} />
        <StitchSvg blinking={blink} excited={excited} />
        <span className="pointer-events-none absolute -top-8 right-1/2 translate-x-1/2 glass rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest text-white/85 opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
          tap me
        </span>
      </button>
    </>
  );
}
