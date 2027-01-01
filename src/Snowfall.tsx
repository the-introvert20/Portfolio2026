import { useEffect, useRef } from "react";

type Flake = {
  x: number; y: number; depth: number; size: number; fall: number;
  phase: number; sway: number; angle: number; spin: number;
  vx: number; vy: number; alpha: number; crystal: boolean;
};

function makeSprite(crystal: boolean) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  if (crystal) {
    ctx.translate(32, 32);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineCap = "round";
    for (let arm = 0; arm < 6; arm++) {
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -27);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(0, -13);
      ctx.lineTo(8, -20);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
  } else {
    const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    gradient.addColorStop(0, "rgba(226,232,240,1)");
    gradient.addColorStop(0.45, "rgba(226,232,240,.45)");
    gradient.addColorStop(1, "rgba(226,232,240,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  return sprite;
}

// Adapted from the supplied PixelSnow particle simulation.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const soft = makeSprite(false);
    const crystal = makeSprite(true);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, raf = 0, last = 0, time = 0;
    let flakes: Flake[] = [];
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, time: 0 };

    const makeFlake = (anywhere: boolean): Flake => {
      const depth = Math.random() ** 1.7;
      const isCrystal = depth > 0.65 && Math.random() < 0.18;
      const isSoftForeground = !isCrystal && depth > 0.86 && Math.random() < 0.45;
      const size = isCrystal ? 11 + depth * 7 : isSoftForeground ? 12 + depth * 6 : 2.8 + depth * 7.8;
      return {
        x: Math.random() * width, y: anywhere ? Math.random() * height : -size,
        depth, size, fall: (14 + depth * 34) * (0.85 + Math.random() * 0.3),
        phase: Math.random() * Math.PI * 2, sway: 0.5 + Math.random(),
        angle: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.6,
        vx: 0, vy: 0, alpha: isSoftForeground ? 0.24 : 0.19 + depth * 0.41, crystal: isCrystal,
      };
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const gust = 5 + Math.sin(time * 0.37) * 4 + Math.sin(time * 0.13 + 1) * 3;
      const damp = Math.exp(-3.4 * dt);
      pointer.vx *= damp;
      pointer.vy *= damp;
      for (const f of flakes) {
        if (dt) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 10000) {
            const near = 1 - Math.sqrt(d2) / 100;
            f.vx += (pointer.vx * 0.22 + dx) * near * dt * 4;
            f.vy += (pointer.vy * 0.22 + dy) * near * dt * 4;
          }
          f.vx *= damp;
          f.vy *= damp;
          f.phase += f.sway * dt;
          f.angle += f.spin * dt;
          f.x += (gust * (0.3 + f.depth) + Math.cos(f.phase) * 5 + f.vx) * dt;
          f.y += (f.fall + f.vy) * dt;
          if (f.y > height + f.size) {
            f.y = -f.size;
            f.x = Math.random() * width;
            f.vx = f.vy = 0;
          }
          if (f.y < -f.size * 3) f.y = -f.size;
          if (f.x > width + f.size) f.x = -f.size;
          else if (f.x < -f.size) f.x = width + f.size;
        }
        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(crystal, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(soft, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(390, Math.round(w * h / 4200));
      const columns = Math.max(1, Math.ceil(Math.sqrt(count * w / h)));
      const rows = Math.max(1, Math.ceil(count / columns));
      flakes = Array.from({ length: count }, (_, i) => {
        const flake = makeFlake(true);
        const cell = Math.floor(i * columns * rows / count);
        flake.x = ((cell % columns) + Math.random()) * w / columns;
        flake.y = (Math.floor(cell / columns) + Math.random()) * h / rows;
        return flake;
      });
      draw(0);
    };

    const frame = (now: number) => {
      raf = 0;
      if (document.hidden || motion.matches) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      pointer.x = pointer.y = -1e4;
      pointer.vx = pointer.vy = pointer.time = 0;
    };
    const sync = () => {
      stop();
      if (document.hidden) return;
      if (motion.matches) { draw(0); return; }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      const gap = (e.timeStamp - pointer.time) / 1000;
      if (pointer.time && gap > 0 && gap < 0.15) {
        const clamp = (v: number) => Math.max(-700, Math.min(700, v));
        pointer.vx = clamp((e.clientX - pointer.x) / gap);
        pointer.vy = clamp((e.clientY - pointer.y) / gap);
      } else {
        pointer.vx = pointer.vy = 0;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.time = e.timeStamp;
    };
    const leave = () => {
      pointer.x = pointer.y = -1e4;
      pointer.time = pointer.vx = pointer.vy = 0;
    };

    resize();
    sync();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);

  return <canvas ref={canvasRef} className="global-snow" aria-hidden="true" />;
}