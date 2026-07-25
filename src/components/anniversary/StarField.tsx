import { useEffect, useRef } from "react";

type Props = {
  density?: number;      // 0..1
  fireflies?: boolean;
  weather?: "clear" | "rain" | "snow";
  brighter?: boolean;    // for finale
};

/**
 * Full-screen canvas: stars, twinkles, shooting stars, fireflies,
 * floating hearts + petals, optional rain/snow. GPU-friendly, single RAF.
 */
export default function StarField({ density = 0.6, fireflies = true, weather = "clear", brighter = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ density, fireflies, weather, brighter });
  stateRef.current = { density, fireflies, weather, brighter };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    let raf = 0;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Star = { x: number; y: number; r: number; a: number; s: number; c: string };
    type Firefly = { x: number; y: number; vx: number; vy: number; a: number; ph: number };
    type Float = { x: number; y: number; vy: number; vx: number; rot: number; vr: number; k: "heart" | "petal"; hue: number; sz: number; life: number };
    type Shoot = { x: number; y: number; vx: number; vy: number; life: number };
    type Drop = { x: number; y: number; v: number; l: number; k: "rain" | "snow"; a: number };

    let stars: Star[] = [];
    let flies: Firefly[] = [];
    let floats: Float[] = [];
    let shoots: Shoot[] = [];
    let drops: Drop[] = [];
    let lastShoot = 0;
    let lastFloat = 0;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // rebuild stars proportional to viewport
      const count = Math.floor((w * h) / 4200 * stateRef.current.density);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.2,
        a: Math.random() * 0.9 + 0.1,
        s: Math.random() * 0.012 + 0.002, // twinkle speed
        c: Math.random() > 0.9 ? "#ffe6c7" : Math.random() > 0.6 ? "#fff5e0" : "#ffffff",
      }));
      flies = Array.from({ length: 22 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        a: Math.random(),
        ph: Math.random() * Math.PI * 2,
      }));
    }

    function spawnFloat() {
      const isHeart = Math.random() > 0.55;
      floats.push({
        x: Math.random() * w,
        y: h + 20,
        vy: -(0.15 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 0.2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.01,
        k: isHeart ? "heart" : "petal",
        hue: isHeart ? 350 + Math.random() * 20 : 20 + Math.random() * 30,
        sz: 6 + Math.random() * 10,
        life: 0,
      });
      if (floats.length > 60) floats.shift();
    }

    function spawnShoot() {
      shoots.push({
        x: -50 + Math.random() * w * 0.4,
        y: Math.random() * h * 0.4,
        vx: 6 + Math.random() * 4,
        vy: 2 + Math.random() * 1.5,
        life: 1,
      });
    }

    function spawnDrops() {
      const { weather } = stateRef.current;
      if (weather === "clear") { drops = []; return; }
      const target = weather === "rain" ? 180 : 120;
      while (drops.length < target) {
        drops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          v: weather === "rain" ? 6 + Math.random() * 6 : 0.6 + Math.random() * 1.2,
          l: weather === "rain" ? 10 + Math.random() * 12 : 2 + Math.random() * 2,
          k: weather,
          a: weather === "rain" ? 0.35 + Math.random() * 0.35 : 0.7 + Math.random() * 0.3,
        });
      }
      if (drops.length > target) drops.length = target;
    }

    function drawHeart(x: number, y: number, s: number, rot: number, color: string) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(s / 20, s / 20);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(10, -18, 22, -4, 0, 14);
      ctx.bezierCurveTo(-22, -4, -10, -18, 0, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    function drawPetal(x: number, y: number, s: number, rot: number, color: string) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.9, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    let t = 0;
    function frame() {
      t++;
      const { fireflies, weather, brighter } = stateRef.current;
      ctx.clearRect(0, 0, w, h);

      // Stars
      for (const s of stars) {
        s.a += s.s;
        const alpha = (Math.sin(s.a) + 1) / 2 * (brighter ? 1 : 0.9) + 0.08;
        ctx.beginPath();
        ctx.fillStyle = s.c;
        ctx.globalAlpha = alpha;
        ctx.arc(s.x, s.y, s.r * (brighter ? 1.4 : 1), 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.1) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.arc(s.x, s.y, s.r * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Shooting stars occasional
      if (t - lastShoot > 380 && Math.random() < 0.02) { spawnShoot(); lastShoot = t; }
      for (const sh of shoots) {
        sh.x += sh.vx; sh.y += sh.vy; sh.life -= 0.008;
        const grd = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 20, sh.y - sh.vy * 20);
        grd.addColorStop(0, `rgba(255,240,220,${Math.max(0, sh.life)})`);
        grd.addColorStop(1, "rgba(255,240,220,0)");
        ctx.strokeStyle = grd;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * 20, sh.y - sh.vy * 20);
        ctx.stroke();
      }
      shoots = shoots.filter((s) => s.life > 0 && s.x < w + 100 && s.y < h + 100);

      // Fireflies
      if (fireflies) {
        for (const f of flies) {
          f.ph += 0.03;
          f.x += f.vx + Math.sin(f.ph) * 0.15;
          f.y += f.vy + Math.cos(f.ph * 0.7) * 0.15;
          if (f.x < 0) f.x = w; if (f.x > w) f.x = 0;
          if (f.y < 0) f.y = h; if (f.y > h) f.y = 0;
          const a = (Math.sin(f.ph * 1.3) + 1) / 2 * 0.9 + 0.1;
          const grd = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 18);
          grd.addColorStop(0, `rgba(255, 220, 140, ${a})`);
          grd.addColorStop(1, "rgba(255, 220, 140, 0)");
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(f.x, f.y, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Floating hearts / petals
      if (t - lastFloat > 26) { spawnFloat(); lastFloat = t; }
      for (const p of floats) {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += p.vr;
        p.life += 1;
        const alpha = Math.min(1, p.life / 60) * Math.min(1, (h - Math.max(0, -p.y)) / h);
        ctx.globalAlpha = alpha * 0.85;
        const color = p.k === "heart"
          ? `hsl(${p.hue}, 80%, 68%)`
          : `hsl(${p.hue}, 60%, 82%)`;
        if (p.k === "heart") drawHeart(p.x, p.y, p.sz, p.rot, color);
        else drawPetal(p.x, p.y, p.sz, p.rot, color);
      }
      ctx.globalAlpha = 1;
      floats = floats.filter((p) => p.y > -40);

      // Weather
      spawnDrops();
      for (const d of drops) {
        if (d.k === "rain") {
          d.y += d.v;
          if (d.y > h) { d.y = -20; d.x = Math.random() * w; }
          ctx.strokeStyle = `rgba(180,200,230,${d.a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 1, d.y + d.l);
          ctx.stroke();
        } else {
          d.y += d.v; d.x += Math.sin((d.y + d.x) * 0.01) * 0.3;
          if (d.y > h) { d.y = -10; d.x = Math.random() * w; }
          ctx.globalAlpha = d.a;
          ctx.fillStyle = "#f5f7ff";
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.l, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(frame);

    // Click-to-sparkle
    function onClick(e: MouseEvent) {
      for (let i = 0; i < 14; i++) {
        floats.push({
          x: e.clientX + (Math.random() - 0.5) * 20,
          y: e.clientY + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 3,
          vy: -1 - Math.random() * 2,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.2,
          k: Math.random() > 0.5 ? "heart" : "petal",
          hue: 340 + Math.random() * 40,
          sz: 6 + Math.random() * 8,
          life: 0,
        });
      }
    }
    window.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ background: "var(--grad-night)" }}
    />
  );
}
