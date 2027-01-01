import { useEffect, useRef } from "react";

type Flake = {
  x: number; y: number; depth: number; size: number; fall: number;
  phase: number; sway: number; angle: number; spin: number;
  vx: number; vy: number; alpha: number; kind: "soft" | "crystal" | "blur";
};

function makeSprite(kind: Flake["kind"]) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  if (kind === "crystal") {
    ctx.translate(32, 32);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineCap = "round";
    for (let arm = 0; arm < 6; arm++) {
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -28);
      ctx.stroke();
      ctx.lineWidth = 2;
      for (const [at, reach] of [[13, 6], [22, 8]]) {
        ctx.beginPath();
        ctx.moveTo(-reach, -at - reach * .8);
        ctx.lineTo(0, -at);
        ctx.lineTo(reach, -at - reach * .8);
        ctx.stroke();
      }
      ctx.rotate(Math.PI / 3);
    }
  } else {
    const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    gradient.addColorStop(0, "rgba(226,232,240,1)");
    gradient.addColorStop(.45, kind === "blur" ? "rgba(226,232,240,.25)" : "rgba(226,232,240,.45)");
    gradient.addColorStop(1, "rgba(226,232,240,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  return sprite;
}

// Transparent canvas adaptation of the supplied PixelSnow simulation.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = { soft: makeSprite("soft"), crystal: makeSprite("crystal"), blur: makeSprite("blur") };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, raf = 0, last = 0, time = 0;
    let flakes: Flake[] = [];
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, time: 0 };

    const makeFlake = (): Flake => {
      const depth = Math.random() ** 1.7;
      const roll = Math.random();
      const kind = depth > .6 && roll < .3 ? "crystal"
        : depth > .8 && roll > .72 ? "blur" : "soft";
      const size = kind === "crystal" ? 12 + depth * 10
        : kind === "blur" ? 22 + depth * 18 : 2.6 + depth * 8;
      return {
        x: Math.random() * width, y: Math.random() * height,
        depth, size, kind, fall: (22 + depth * 57) * (.85 + Math.random() * .3),
        phase: Math.random() * Math.PI * 2, sway: .5 + Math.random() * 1.1,
        angle: Math.random() * Math.PI * 2, spin: (Math.random() - .5) * 1.1,
        vx: 0, vy: 0,
        alpha: kind === "blur" ? .19 + Math.random() * .12 : .23 + depth * .48,
      };
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const gust = 10 + Math.sin(time * .37) * 9 + Math.sin(time * .13 + 1) * 6;
      const damp = Math.exp(-2.1 * dt);
      const age = performance.now() - pointer.time;
      const active = pointer.time > 0 && age < 220;
      const pointerSpeed = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 350);
      for (const f of flakes) {
        if (dt) {
          if (active) {
            const dx = f.x - pointer.x, dy = f.y - pointer.y;
            const radius = 130 + f.depth * 35;
            const d2 = dx * dx + dy * dy;
            if (d2 < radius * radius) {
              const distance = Math.sqrt(d2);
              const nx = distance > .01 ? dx / distance : Math.cos(f.phase);
              const ny = distance > .01 ? dy / distance : Math.sin(f.phase);
              const near = 1 - distance / radius;
              const influence = near * near * (3 - 2 * near);
              const radial = (600 + 1000 * pointerSpeed) * influence;
              const turn = (dx * pointer.vy - dy * pointer.vx) >= 0 ? 1 : -1;
              const swirl = turn * 1000 * pointerSpeed * influence;
              f.vx += (nx * radial - ny * swirl + pointer.vx * .9 * influence) * dt;
              f.vy += (ny * radial + nx * swirl + pointer.vy * .9 * influence) * dt;
            }
          }
          f.vx *= damp;
          f.vy *= damp;
          const velocity = Math.hypot(f.vx, f.vy);
          if (velocity > 460) {
            f.vx *= 460 / velocity;
            f.vy *= 460 / velocity;
          }
          f.phase += f.sway * dt;
          f.angle += f.spin * dt;
          f.x += (gust * (.3 + f.depth) + Math.cos(f.phase) * 7 + f.vx) * dt;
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
        if (f.kind === "crystal") {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(sprites.crystal, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sprites[f.kind], f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
      if (age > 220) pointer.vx = pointer.vy = 0;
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
      const count = Math.min(650, Math.round(w * h / 1700));
      const columns = Math.max(1, Math.ceil(Math.sqrt(count * w / h)));
      const rows = Math.max(1, Math.ceil(count / columns));
      flakes = Array.from({ length: count }, (_, i) => {
        const flake = makeFlake();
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
      const dt = Math.min(.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const leave = () => {
      pointer.x = pointer.y = -1e4;
      pointer.time = pointer.vx = pointer.vy = 0;
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      leave();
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
      if (pointer.time && gap > 0 && gap < .15) {
        const clamp = (v: number) => Math.max(-900, Math.min(900, v));
        pointer.vx = clamp((e.clientX - pointer.x) / gap);
        pointer.vy = clamp((e.clientY - pointer.y) / gap);
      } else {
        pointer.vx = pointer.vy = 0;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.time = e.timeStamp;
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