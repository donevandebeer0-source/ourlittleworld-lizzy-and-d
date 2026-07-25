import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "olw-music-pos";
const SONG_NAME = "Our Song";

export default function MusicPlayer({ start }: { start: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(0.55);
  const [available, setAvailable] = useState(true);
  const targetVol = useRef(0.55);
  const fadeRaf = useRef<number | null>(null);

  // Fade helper
  function fadeTo(to: number, ms: number) {
    const a = ref.current; if (!a) return;
    const from = a.volume;
    const t0 = performance.now();
    if (fadeRaf.current) cancelAnimationFrame(fadeRaf.current);
    function step(t: number) {
      const p = Math.min(1, (t - t0) / ms);
      const v = from + (to - from) * p;
      if (a) a.volume = Math.max(0, Math.min(1, v));
      if (p < 1) fadeRaf.current = requestAnimationFrame(step);
    }
    fadeRaf.current = requestAnimationFrame(step);
  }

  // Resume position
  useEffect(() => {
    const a = ref.current; if (!a) return;
    const saved = Number(localStorage.getItem(STORAGE_KEY) || "0");
    if (!Number.isNaN(saved) && saved > 0) {
      const onLoaded = () => {
        try { a.currentTime = Math.min(saved, (a.duration || saved) - 0.5); } catch {}
        a.removeEventListener("loadedmetadata", onLoaded);
      };
      a.addEventListener("loadedmetadata", onLoaded);
    }
  }, []);

  // Persist position
  useEffect(() => {
    const a = ref.current; if (!a) return;
    const id = window.setInterval(() => {
      if (!a.paused) localStorage.setItem(STORAGE_KEY, String(a.currentTime));
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  // Start on unlock — fade in from 0 over 3s
  useEffect(() => {
    if (!start || !ref.current) return;
    const a = ref.current;
    a.loop = true;
    a.volume = 0;
    targetVol.current = vol;
    a.play()
      .then(() => {
        setPlaying(true);
        fadeTo(muted ? 0 : vol, 3000);
      })
      .catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  // Sync volume/mute without abrupt jumps
  useEffect(() => {
    targetVol.current = vol;
    fadeTo(muted ? 0 : vol, 250);
  }, [vol, muted]);

  function toggle() {
    const a = ref.current; if (!a) return;
    if (playing) {
      fadeTo(0, 350);
      window.setTimeout(() => { a.pause(); setPlaying(false); }, 360);
    } else {
      a.play().then(() => { setPlaying(true); fadeTo(muted ? 0 : vol, 800); }).catch(() => {});
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 glass rounded-full pl-2 pr-3 py-2 flex items-center gap-2 text-white/90 text-sm max-w-[92vw]">
      <audio
        ref={ref}
        src="/music/song.mp3"
        preload="auto"
        onError={() => setAvailable(false)}
        onCanPlay={() => setAvailable(true)}
      />
      <button
        aria-label={playing ? "Pause" : "Play"}
        onClick={toggle}
        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center transition"
      >
        {playing ? "❚❚" : "▶"}
      </button>
      <button
        aria-label={muted ? "Unmute" : "Mute"}
        onClick={() => setMuted((m) => !m)}
        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center transition"
      >{muted ? "🔇" : "🔊"}</button>
      <input
        aria-label="Volume"
        type="range" min={0} max={1} step={0.01} value={vol}
        onChange={(e) => setVol(Number(e.target.value))}
        className="w-16 sm:w-20 accent-[color:var(--rose)]"
      />
      <div className="hidden sm:flex items-center gap-1.5 pl-1 border-l border-white/10 ml-1">
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${playing ? "bg-[color:var(--rose)] animate-pulse" : "bg-white/30"}`} />
        <span className="font-hand text-base text-white/85 truncate max-w-[140px]">
          {available ? SONG_NAME : "add /music/song.mp3"}
        </span>
      </div>
    </div>
  );
}
