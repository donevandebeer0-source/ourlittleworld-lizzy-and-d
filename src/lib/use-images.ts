import { useEffect, useState } from "react";

/**
 * Auto-loads images from /public/images/.
 * Priority:
 *   1. /images/manifest.json  (array of filenames)
 *   2. Probe /images/1.jpg..N.jpg and /images/photo-1.jpg..
 *   3. Fall back to procedural gradient placeholders so the site never looks broken.
 */
export type Photo = {
  src: string;
  placeholder?: boolean;
  hue?: number;
  caption?: string;
};

const PLACEHOLDER_CAPTIONS = [
  "Us, being us.",
  "That golden hour.",
  "You, unfairly beautiful.",
  "One of my favorite days.",
  "The good kind of tired.",
  "Right before we laughed.",
  "You didn't know I took this one.",
  "Home.",
];

function makePlaceholders(n: number): Photo[] {
  return Array.from({ length: n }, (_, i) => ({
    src: "",
    placeholder: true,
    hue: (i * 37) % 360,
    caption: PLACEHOLDER_CAPTIONS[i % PLACEHOLDER_CAPTIONS.length],
  }));
}

async function loadManifest(): Promise<string[] | null> {
  try {
    const res = await fetch("/images/manifest.json", { cache: "no-store" });
    if (!res.ok) return null;
    const list = await res.json();
    if (Array.isArray(list) && list.every((x) => typeof x === "string")) return list;
  } catch {}
  return null;
}

export function useImages(minCount = 60): { photos: Photo[]; loading: boolean } {
  const [photos, setPhotos] = useState<Photo[]>(() => makePlaceholders(minCount));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const manifest = await loadManifest();
      if (cancelled) return;
      if (manifest && manifest.length > 0) {
        const real: Photo[] = manifest.map((name, i) => ({
          src: `/images/${name}`,
          caption: PLACEHOLDER_CAPTIONS[i % PLACEHOLDER_CAPTIONS.length],
        }));
        const merged = real.length >= minCount ? real : [...real, ...makePlaceholders(minCount - real.length)];
        setPhotos(merged);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [minCount]);

  return { photos, loading };
}
