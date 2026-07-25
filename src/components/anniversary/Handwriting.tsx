import { useEffect, useRef, useState } from "react";

/** Renders a paragraph as if it's being written live — character by character. */
export function Handwriting({ text, speed = 26, className = "", start = true }: { text: string; speed?: number; className?: string; start?: boolean }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !start) return;
    if (i >= text.length) return;
    const id = setTimeout(() => setI((v) => v + 1), speed);
    return () => clearTimeout(id);
  }, [i, visible, start, text, speed]);

  return (
    <div ref={ref} className={className}>
      <span>{text.slice(0, i)}</span>
      <span className="inline-block w-[2px] h-[1em] align-middle bg-current animate-pulse" aria-hidden="true" />
    </div>
  );
}
