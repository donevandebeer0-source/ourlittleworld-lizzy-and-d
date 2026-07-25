import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import StarField from "@/components/anniversary/StarField";
import { PhotoTile } from "@/components/anniversary/PhotoTile";
import Lightbox from "@/components/anniversary/Lightbox";
import MusicPlayer from "@/components/anniversary/MusicPlayer";
import Countdown from "@/components/anniversary/Countdown";
import { ReasonCard } from "@/components/anniversary/ReasonCard";
import { Handwriting } from "@/components/anniversary/Handwriting";
import { Reveal } from "@/components/anniversary/Reveal";
import Stitch from "@/components/anniversary/Stitch";
import { useImages } from "@/lib/use-images";
import {
  CHAPTERS, OPENING_LINES, BEGINNING, HOW_WE_MET, LITTLE_THINGS,
  FAVORITE_MOMENTS, LETTERS, FUTURE_MESSAGE, FINALE, get365Reasons,
} from "@/lib/anniversary-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Our Little World — Happy One Year, Princess" },
      { name: "description", content: "A cinematic anniversary journey — chapters, letters, 365 reasons, and every little thing that makes us, us." },
      { property: "og:title", content: "Our Little World" },
      { property: "og:description", content: "A cinematic one-year anniversary letter you can scroll through." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#0b0812" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500;600&family=Caveat:wght@400;600&display=swap" },
    ],
  }),
  component: Page,
});

/* ============================================================
   HEADER / PROGRESS
   ============================================================ */
function ChapterProgress({ started }: { started: boolean }) {
  const [p, setP] = useState(0);
  const [active, setActive] = useState("beginning");

  useEffect(() => {
    if (!started) return;
    function onScroll() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? window.scrollY / max : 0);
      let cur = "beginning";
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = c.id;
      }
      setActive(cur);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [started]);

  if (!started) return null;
  const label = CHAPTERS.find((c) => c.id === active)?.label ?? "";
  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-40 h-[3px] bg-white/5">
        <div className="h-full bg-gradient-to-r from-[color:var(--rose)] via-[color:var(--gold)] to-[color:var(--rose)]"
             style={{ width: `${p * 100}%`, boxShadow: "0 0 20px var(--rose)" }} />
      </div>
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 glass rounded-full px-4 py-1.5 text-xs sm:text-sm text-white/80 tracking-[.2em] uppercase">
        <span className="text-white/40 mr-2">Chapter</span>{label}
      </div>
    </>
  );
}

/* ============================================================
   WELCOME
   ============================================================ */
function Welcome({ onEnter }: { onEnter: () => void }) {
  const [phase, setPhase] = useState<"button" | "lines" | "gone">("button");
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (phase !== "lines") return;
    if (lineIdx >= OPENING_LINES.length) {
      const t = setTimeout(() => setPhase("gone"), 1400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLineIdx((i) => i + 1), 2200);
    return () => clearTimeout(t);
  }, [phase, lineIdx]);

  useEffect(() => { if (phase === "gone") onEnter(); }, [phase, onEnter]);

  return (
    <div className={`fixed inset-0 z-50 grid place-items-center transition-all duration-[1600ms] ${phase === "gone" ? "opacity-0 pointer-events-none scale-110 blur-md" : ""}`}>
      <div className="text-center px-6 max-w-3xl">
        {phase === "button" && (
          <div className="animate-fade-in space-y-8">
            <div className="uppercase tracking-[.5em] text-xs text-white/50">a private world</div>
            <h1 className="font-display italic text-5xl sm:text-7xl gradient-text-rose text-rose-glow leading-[1.05]">
              Our Little World
            </h1>
            <p className="text-white/60 max-w-md mx-auto text-sm sm:text-base">
              Made only for you. Best with sound on, lights off, and your whole heart open.
            </p>
            <button
              onClick={() => setPhase("lines")}
              className="btn-glow animate-glow-pulse rounded-full px-8 sm:px-10 py-4 text-white font-medium tracking-wide text-base sm:text-lg hover:scale-[1.04] active:scale-[.98]"
            >
              Tap to Enter Our Little World&nbsp;❤️
            </button>
            <div className="text-[11px] text-white/40 pt-2">music starts softly when you tap</div>
          </div>
        )}
        {phase === "lines" && (
          <div className="space-y-6 min-h-[300px] flex flex-col justify-center">
            {OPENING_LINES.slice(0, Math.min(lineIdx + 1, OPENING_LINES.length)).map((line, i) => (
              <div
                key={i}
                className="animate-fade-up font-display italic text-3xl sm:text-5xl text-white/95"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {i === OPENING_LINES.length - 1 ? (
                  <span className="gradient-text-rose text-rose-glow">{line}</span>
                ) : line}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   PAGE
   ============================================================ */
function Page() {
  const [entered, setEntered] = useState(false);
  const [music, setMusic] = useState(false);
  const { photos } = useImages(120);
  const reasons = useMemo(() => get365Reasons(), []);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [weather, setWeather] = useState<"clear" | "rain" | "snow">("clear");
  const [density, setDensity] = useState(0.6);
  const [flies, setFlies] = useState(true);
  const [brighter, setBrighter] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function move(e: MouseEvent) {
      if (!cursorRef.current) return;
      cursorRef.current.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
    }
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  function unlock(name: string) {
    setAchievements((a) => {
      if (a.includes(name)) return a;
      setToast(`🏆 ${name}`);
      setTimeout(() => setToast(null), 2600);
      return [...a, name];
    });
  }

  // Finale trigger
  useEffect(() => {
    function onScroll() {
      const finale = document.getElementById("finale");
      if (finale && finale.getBoundingClientRect().top < window.innerHeight * 0.5) setBrighter(true);
      else setBrighter(false);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative min-h-screen text-white">
      <StarField density={density} fireflies={flies} weather={weather} brighter={brighter} />
      <div ref={cursorRef} className="cursor-dot hidden md:block" />

      {!entered && (
        <Welcome onEnter={() => { setEntered(true); setMusic(true); unlock("You opened the door"); }} />
      )}

      <ChapterProgress started={entered} />
      <MusicPlayer start={music} />
      {entered && <Stitch photos={photos} />}

      {/* Sky controls */}
      {entered && (
        <div className="fixed top-4 right-4 z-40 glass rounded-2xl p-2 flex flex-col gap-2 text-xs text-white/80">
          <div className="flex gap-1">
            {(["clear", "rain", "snow"] as const).map((w) => (
              <button key={w} onClick={() => setWeather(w)}
                className={`px-2 py-1 rounded-lg transition ${weather === w ? "bg-white/20" : "hover:bg-white/10"}`}>
                {w === "clear" ? "☾" : w === "rain" ? "☂" : "❄"}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2">
            <span className="opacity-60">stars</span>
            <input type="range" min={0.2} max={1} step={0.05} value={density}
              onChange={(e) => setDensity(Number(e.target.value))} className="w-16 accent-[color:var(--gold)]" />
          </label>
          <label className="flex items-center gap-2 justify-between">
            <span className="opacity-60">fireflies</span>
            <input type="checkbox" checked={flies} onChange={(e) => setFlies(e.target.checked)} />
          </label>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 glass-strong rounded-full px-5 py-2 text-sm animate-fade-up">
          {toast}
        </div>
      )}

      {/* ========== MAIN CONTENT ========== */}
      <main className={`relative z-10 ${entered ? "" : "invisible"}`}>
        {/* Anchor for progress start */}
        <div id="welcome" />

        {/* SECTION 1 — BEGINNING */}
        <section id="beginning" className="min-h-screen flex items-center py-24 px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
            <Reveal>
              <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter One</div>
              <h2 className="mt-3 font-display italic text-5xl sm:text-7xl leading-[1] gradient-text-rose text-rose-glow">
                {BEGINNING.title}
              </h2>
              <p className="mt-8 text-lg sm:text-xl text-white/85 leading-relaxed max-w-lg">
                {BEGINNING.quote}
              </p>
              <div className="mt-10">
                <Countdown />
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden glass-strong">
                <div className="absolute inset-0 animate-ken">
                  <img
  src="/images/IMG-20250802-WA0014.jpg"
  alt="Where it all began"
  className="h-full w-full object-cover"
/>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute inset-6 flex items-end">
                  <div className="font-hand text-2xl text-white/90"> My baby. Hierdie was van ons eerste kuier saam. ❤️ Ek hoop jy weet hoe ongelooflik lief ek jou het. My sexy, gorgeous, beautiful gremlin. Vir altyd jy.</div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 2 — HOW WE MET (Timeline) */}
        <section id="met" className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Two</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">
                  {HOW_WE_MET.title}
                </h2>
                <p className="mt-6 max-w-2xl mx-auto text-white/70 font-hand text-2xl">
                  {HOW_WE_MET.note}
                </p>
              </div>
            </Reveal>

            <div className="mt-16 relative">
              <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[color:var(--rose)]/50 to-transparent hidden md:block" />
              <div className="space-y-16">
                {HOW_WE_MET.timeline.map((t, i) => (
                  <Reveal key={i} delay={i * 80}>
                    <div className={`grid md:grid-cols-2 gap-8 items-center ${i % 2 ? "md:[direction:rtl]" : ""}`}>
                      <div className="[direction:ltr] relative aspect-[4/3] rounded-3xl overflow-hidden glass-strong">
                        <PhotoTile photo={photos[(i + 1) % photos.length]} className="animate-ken" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      </div>
                      <div className="[direction:ltr]">
                        <div className="uppercase tracking-[.3em] text-xs text-[color:var(--gold)]">{t.time}</div>
                        <h3 className="mt-2 font-display italic text-3xl sm:text-4xl text-white">{t.text}</h3>
                        <div className="mt-4 font-hand text-xl text-[color:var(--blush)]">
                          — and I never came back from it.
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — FIRST MEMORIES */}
        <section id="first" className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center mb-14">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Three</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">First Memories</h2>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {photos.slice(0, 9).map((p, i) => (
                <Reveal key={i} delay={i * 40}>
                  <button
                    onClick={() => { setLightbox(i); unlock("First photo opened"); }}
                    className="group relative aspect-square w-full overflow-hidden rounded-3xl glass-strong"
                  >
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
                      <PhotoTile photo={p} />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                    <div className="absolute bottom-3 left-4 right-4 translate-y-4 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition font-hand text-lg text-white">
                      {p.caption}
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4 — ADVENTURES (masonry) */}
        <section id="adventures" className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="text-center mb-14">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Four</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">Our Adventures</h2>
                <p className="mt-4 text-white/60 max-w-xl mx-auto">Every photo is a portal. Tap any of them.</p>
              </div>
            </Reveal>
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
              {photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => { setLightbox(i); if (i > 10) unlock("Explorer of memories"); }}
                  className="mb-4 block w-full overflow-hidden rounded-2xl glass-strong break-inside-avoid group relative"
                  style={{ aspectRatio: [3/4, 4/3, 1, 4/5, 5/4][i % 5] }}
                >
                  <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
                    <PhotoTile photo={p} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5 — 365 REASONS */}
        <section id="reasons" className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="text-center mb-12">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Five</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">365 Reasons I Love You</h2>
                <p className="mt-4 text-white/60">One for every day of our first year. Tap to flip.</p>
              </div>
            </Reveal>
            <ReasonGrid reasons={reasons} onFlipMany={() => unlock("You read a whole year of reasons")} />
          </div>
        </section>

        {/* SECTION 6 — LETTERS */}
        <section id="letters" className="py-24 px-4">
          <div className="max-w-5xl mx-auto">
            <Reveal>
              <div className="text-center mb-12">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Six</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">Letters</h2>
              </div>
            </Reveal>
            <div className="space-y-16">
              {LETTERS.map((letter, i) => (
                <Reveal key={i}>
                  <article
                    className="paper rounded-3xl p-8 sm:p-14 max-w-3xl mx-auto"
                    style={{ transform: `rotate(${i % 2 ? -0.6 : 0.6}deg)` }}
                  >
                    <div className="font-display italic text-3xl mb-4">{letter.title}</div>
                    <div className="font-hand text-xl sm:text-2xl leading-[1.6] whitespace-pre-line">
                      <Handwriting text={letter.body} speed={22} />
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <div className="text-xs uppercase tracking-[.3em] opacity-60">sealed with love</div>
                      <div className="w-12 h-12 rounded-full grid place-items-center text-white text-xl"
                           style={{ background: "radial-gradient(circle at 30% 30%, #d64545, #7a1c1c)", boxShadow: "0 6px 14px rgba(0,0,0,.4)" }}>
                        ❤
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 7 — POLAROIDS */}
        <section id="polaroids" className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center mb-12">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Seven</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">Random Cute Memories</h2>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
              {photos.slice(0, 12).map((p, i) => {
                const rot = ((i * 37) % 12) - 6;
                return (
                  <Reveal key={i} delay={i * 40}>
                    <div className="polaroid rounded-md animate-drift"
                         style={{ ["--r" as any]: `${rot}deg`, transform: `rotate(${rot}deg)` }}>
                      <div className="aspect-square overflow-hidden">
                        <PhotoTile photo={p} className="h-full w-full" />
                      </div>
                      <div className="font-hand text-lg text-center mt-2">{p.caption}</div>
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-amber-100/70 rotate-[-2deg] rounded-sm shadow" />
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 8 — LITTLE THINGS */}
        <section id="little" className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <Reveal>
              <div className="text-center mb-12">
                <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Eight</div>
                <h2 className="mt-3 font-display italic text-5xl sm:text-6xl gradient-text-rose text-rose-glow">The Little Things</h2>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {LITTLE_THINGS.map((t, i) => (
                <Reveal key={i} delay={i * 30}>
                  <div className="glass-strong rounded-3xl p-6 aspect-square grid place-items-center text-center animate-float-y"
                       style={{ animationDelay: `${i * 0.3}s`, boxShadow: "0 0 40px oklch(0.78 0.14 25 / .15)" }}>
                    <div>
                      <div className="text-2xl">✨</div>
                      <div className="font-display italic text-2xl sm:text-3xl mt-2 gradient-text-gold text-glow">
                        {t}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 9 — FAVORITE MOMENTS (parallax quotes) */}
        <section id="favorites" className="py-8">
          {FAVORITE_MOMENTS.map((m, i) => (
            <div key={i} className="relative h-[85vh] overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0">
                <PhotoTile photo={photos[(i * 5 + 3) % photos.length]} className="h-full w-full animate-ken" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/60" />
              <Reveal>
                <div className="relative z-10 text-center px-6 max-w-3xl">
                  {i === 0 && (
                    <>
                      <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Nine</div>
                      <h2 className="mt-3 font-display italic text-4xl sm:text-6xl gradient-text-rose text-rose-glow mb-8">
                        Favorite Moments
                      </h2>
                    </>
                  )}
                  <blockquote className="font-display italic text-3xl sm:text-5xl text-white/95 leading-tight">
                    “{m.quote}”
                  </blockquote>
                  <div className="mt-6 font-hand text-2xl text-[color:var(--blush)]">— {m.caption}</div>
                </div>
              </Reveal>
            </div>
          ))}
        </section>

        {/* SECTION 10 — FUTURE */}
        <section id="future" className="py-32 px-4 relative overflow-hidden">
          <div className="max-w-3xl mx-auto text-center">
            <Reveal>
              <div className="uppercase tracking-[.4em] text-xs text-[color:var(--gold)]">Chapter Ten</div>
              <h2 className="mt-3 font-display italic text-5xl sm:text-7xl gradient-text-rose text-rose-glow">
                {FUTURE_MESSAGE.title}
              </h2>
              <p className="mt-8 text-xl sm:text-2xl text-white/85 leading-relaxed">
                {FUTURE_MESSAGE.body}
              </p>
            </Reveal>
          </div>
          {/* Photos floating upward */}
          <div className="mt-16 flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
            {photos.slice(0, 8).map((p, i) => (
              <div key={i} className="w-24 sm:w-32 aspect-[3/4] rounded-2xl overflow-hidden glass-strong animate-float-y"
                   style={{ animationDelay: `${i * 0.4}s`, animationDuration: `${6 + (i % 4)}s` }}>
                <PhotoTile photo={p} />
              </div>
            ))}
          </div>
        </section>

        {/* FINALE */}
        <FinaleSection photo={photos[0]} onReplay={() => { window.scrollTo({ top: 0, behavior: "smooth" }); setEntered(false); setMusic(false); }} unlock={unlock} />
      </main>

      {/* Lightbox */}
      <Lightbox photos={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />

      {/* Easter egg */}
      <DontClick unlock={unlock} />

      {/* Back to top */}
      {entered && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-4 left-4 z-40 glass rounded-full w-10 h-10 grid place-items-center text-white/80 hover:scale-110 transition"
        >↑</button>
      )}
    </div>
  );
}

/* ============================================================
   REASON GRID (with paginated view for perf)
   ============================================================ */
function ReasonGrid({ reasons, onFlipMany }: { reasons: string[]; onFlipMany: () => void }) {
  const [count, setCount] = useState(60);
  const [flipped, setFlipped] = useState(0);
  useEffect(() => { if (flipped >= 20) onFlipMany(); }, [flipped, onFlipMany]);
  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
        {reasons.slice(0, count).map((r, i) => (
          <div key={i} onClick={() => setFlipped((f) => f + 1)}>
            <ReasonCard n={i + 1} text={r} />
          </div>
        ))}
      </div>
      {count < reasons.length && (
        <div className="text-center mt-10">
          <button
            onClick={() => setCount((c) => Math.min(reasons.length, c + 60))}
            className="glass-strong rounded-full px-6 py-3 text-sm tracking-wide hover:scale-105 transition"
          >
            Show more reasons ({reasons.length - count} left)
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   FINALE
   ============================================================ */
function FinaleSection({ photo, onReplay, unlock }: { photo: any; onReplay: () => void; unlock: (s: string) => void }) {
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); unlock("You reached the end"); }
    }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [unlock]);

  useEffect(() => {
    if (!inView) return;
    if (step >= FINALE.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 1500);
    return () => clearTimeout(t);
  }, [inView, step]);

  return (
    <section id="finale" ref={ref} className="relative min-h-screen flex items-center justify-center py-32 px-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-70">
          <PhotoTile photo={photo} className="h-full w-full animate-ken" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black" />
      </div>
      <div className="relative z-10 text-center max-w-2xl">
        <div className="space-y-4 min-h-[300px]">
          {FINALE.slice(0, step).map((l, i) => {
            const isLast = i === FINALE.length - 1;
            return (
              <div key={i} className="animate-fade-up">
                <p className={isLast
                  ? "font-display italic text-4xl sm:text-6xl gradient-text-rose text-rose-glow mt-6"
                  : "font-display italic text-2xl sm:text-3xl text-white/90"}>
                  {l}
                </p>
              </div>
            );
          })}
        </div>
        {step >= FINALE.length && (
          <button
            onClick={onReplay}
            className="mt-14 btn-glow animate-glow-pulse rounded-full px-8 py-4 text-white font-medium tracking-wide hover:scale-105 transition"
          >
            Replay Our Story
          </button>
        )}
      </div>
    </section>
  );
}

/* ============================================================
   SECRET BUTTON
   ============================================================ */
const SECRET_MESSAGES = [
  "Told you not to click. Now you have to kiss me.",
  "Every time you click, I love you a little more. Weird system, I know.",
  "You are the plot twist I didn't see coming.",
  "You're my favorite notification.",
  "This button was a trap. So were you. I'm glad I fell in.",
];
function DontClick({ unlock }: { unlock: (s: string) => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  useEffect(() => { if (count >= 5) unlock("Secret keeper"); }, [count, unlock]);
  return (
    <>
      <button
        onClick={() => {
          setMsg(SECRET_MESSAGES[Math.floor(Math.random() * SECRET_MESSAGES.length)]);
          setCount((c) => c + 1);
          setTimeout(() => setMsg(null), 3400);
        }}
        className="fixed bottom-20 left-4 z-40 glass rounded-full px-4 py-2 text-xs text-white/80 hover:scale-105 transition"
      >
        Don't Click ❤️
      </button>
      {msg && (
        <div className="fixed bottom-32 left-4 z-40 glass-strong rounded-2xl px-4 py-3 text-sm max-w-[260px] font-hand text-lg animate-fade-up">
          {msg}
        </div>
      )}
    </>
  );
}
