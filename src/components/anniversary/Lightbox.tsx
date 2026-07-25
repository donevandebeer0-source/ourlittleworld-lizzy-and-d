import { useEffect, useRef, useState } from "react";
import { PhotoTile } from "./PhotoTile";
import type { Photo } from "@/lib/use-images";

export default function Lightbox({
  photos, index, onClose, onIndex,
}: {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (index === null) return;
    setZoom(1);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index! + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndex((index! - 1 + photos.length) % photos.length);
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.25));
      if (e.key === "-") setZoom((z) => Math.max(1, z - 0.25));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, photos.length, onClose, onIndex]);

  if (index === null) return null;
  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        if (Math.abs(dx) > 40) {
          if (dx < 0) onIndex((index + 1) % photos.length);
          else onIndex((index - 1 + photos.length) % photos.length);
        }
        touch.current = null;
      }}
    >
      <button
        className="absolute top-6 right-6 glass rounded-full w-11 h-11 grid place-items-center text-white/90 hover:scale-110 transition"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Close"
      >✕</button>

      <button
        className="absolute left-4 md:left-8 glass rounded-full w-12 h-12 grid place-items-center text-white text-2xl hover:scale-110 transition"
        onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + photos.length) % photos.length); }}
        aria-label="Previous"
      >‹</button>
      <button
        className="absolute right-4 md:right-8 glass rounded-full w-12 h-12 grid place-items-center text-white text-2xl hover:scale-110 transition"
        onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % photos.length); }}
        aria-label="Next"
      >›</button>

      <div
        className="relative max-w-[92vw] max-h-[86vh] w-[min(1200px,92vw)] aspect-[3/2] overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
      >
        <div style={{ transform: `scale(${zoom})`, transition: "transform .3s ease" }} className="h-full w-full">
          <PhotoTile photo={photo} className="h-full w-full rounded-2xl" loading="eager" />
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-hand text-lg">
        {photo.caption} — {index + 1} / {photos.length}
      </div>
    </div>
  );
}
