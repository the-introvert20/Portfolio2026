import { useEffect, useRef } from "react";
import { Contours } from "./art";
import "./intro-gate.css";

function GateWave({ enabled }: { enabled: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, phase = 0, level = enabledRef.current ? 1 : .18;
    const draw = () => {
      ctx.clearRect(0, 0, 560, 96);
      ctx.strokeStyle = "#38E8FF";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 80; i++) {
        const shape = .25 + .75 * Math.abs(Math.sin(i * .19 + phase) * Math.cos(i * .09 - phase * .6));
        const height = 3 + 70 * level * shape;
        ctx.moveTo(i * 7 + 2, 48 - height / 2);
        ctx.lineTo(i * 7 + 2, 48 + height / 2);
      }
      ctx.stroke();
    };
    const tick = (time: number) => {
      const dt = last ? Math.min(.05, (time - last) / 1000) : 1 / 60;
      last = time;
      phase += dt * 2.2;
      const goal = enabledRef.current ? 1 : .18;
      level += (goal - level) * (1 - Math.exp(-dt * 5));
      draw();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (document.hidden) return;
      if (motion.matches) { level = .18; draw(); }
      else frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return <canvas ref={canvas} width={560} height={96} className="gate-wave" aria-hidden />;
}

export function IntroGate({ sound, toggleSound, enter, fullscreen, toggleFullscreen }: {
  sound: boolean; toggleSound: () => void; enter: () => void; fullscreen: boolean; toggleFullscreen: () => void;
}) {
  return <div className="intro-screen intro-gate">
    <Contours />
    <div className="gate-frame">
      <i aria-hidden className="gate-corner tl" /><i aria-hidden className="gate-corner tr" />
      <i aria-hidden className="gate-corner bl" /><i aria-hidden className="gate-corner br" />
      <header className="gate-strip"><strong>UTTAM RAWAT</strong><span>INTRO GATE // 00</span></header>
      <div className="gate-content">
        <div className="gate-identity">
          <h1 className="gate-name"><span>UTTAM</span><span>RAWAT</span></h1>
          <p className="gate-subtitle">B.TECH CSE · AI &amp; FULL-STACK</p>
          <div className="gate-actions">
            <GlassButton autoFocus variant="primary" className="gate-music" onClick={toggleSound} aria-pressed={sound}>{sound ? "MUSIC ON" : "TURN ON MUSIC"}</GlassButton>
            <GlassButton variant="secondary" className="gate-enter" onClick={enter}>ENTER PORTFOLIO ↗</GlassButton>
            <GlassButton variant="utility" className="gate-fullscreen" onClick={toggleFullscreen} aria-pressed={fullscreen}>
              {fullscreen ? "EXIT" : "FULLSCREEN"} <kbd>[F]</kbd>
            </GlassButton>
          </div>
        </div>
        <aside className="gate-system">
          <header><strong>// INTRO SYSTEM</strong><span>SYSTEM LOG</span></header>
          <dl>
            <div><dt>STATUS</dt><dd><i />{sound ? "ACTIVE" : "STANDBY"}</dd></div>
            <div><dt>AUDIO STATE</dt><dd>{sound ? "ENABLED" : "MUTED"}</dd></div>
            <div><dt>SCROLL ENGINE</dt><dd>LENIS + GSAP</dd></div>
          </dl>
          <GateWave enabled={sound} />
          <div className="gate-grid" aria-hidden />
        </aside>
      </div>
      <footer className="gate-strip"><span>2027 UTTAM RAWAT</span><span>REDUCED MOTION SAFE</span></footer>
    </div>
    <div className="gate-rail" aria-hidden>{["00","01","02","03","04","05"].map(n => <span key={n}>{n}</span>)}</div>
  </div>;
}
import { GlassButton } from "./components/GlassButton";
