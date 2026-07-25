import type { Photo } from "@/lib/use-images";

/** A placeholder or real photo tile with warm gradient fallback. */
export function PhotoTile({ photo, className = "", loading = "lazy" }: { photo: Photo; className?: string; loading?: "lazy" | "eager" }) {
  if (photo.placeholder || !photo.src) {
    const h = photo.hue ?? 20;
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{
          background: `
            radial-gradient(120% 80% at 20% 0%, hsl(${h}, 60%, 60% / 0.85), transparent 60%),
            radial-gradient(120% 80% at 80% 100%, hsl(${(h + 60) % 360}, 55%, 45% / 0.7), transparent 60%),
            linear-gradient(135deg, hsl(${h}, 40%, 22%), hsl(${(h + 40) % 360}, 45%, 14%))
          `,
        }}
      >
        <div className="absolute inset-0 opacity-30 mix-blend-overlay"
             style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.3) 1px, transparent 1px)", backgroundSize: "4px 4px" }} />
        <div className="absolute bottom-2 right-3 text-[10px] uppercase tracking-widest text-white/60 font-hand text-sm">
          reserved for you
        </div>
      </div>
    );
  }
  return (
    <img
      src={photo.src}
      alt={photo.caption ?? ""}
      loading={loading}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
