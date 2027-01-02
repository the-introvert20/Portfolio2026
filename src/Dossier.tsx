import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { projects, type Project } from "./data";
import { ProjectArt } from "./ProjectArt";

const count = (n: number) => String(n).padStart(2, "0");

function LinkSlot({ label, url }: { label: string; url?: string }) {
  const style = "border border-line px-3 py-2 font-spec text-xs";
  return url
    ? <a className={`${style} hover:border-cal hover:text-cal`} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
    : <span className={`${style} text-mute opacity-50`} aria-disabled="true" title="Link unavailable">{label}</span>;
}

export function Dossier({ p, close, onCloseStart }: { p: Project; close: () => void; onCloseStart: () => void }) {
  const [offsetPreview, setOffsetPreview] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);
  const btn = useRef<HTMLButtonElement>(null);
  const index = projects.indexOf(p);
  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    onCloseStart();
    animation.current?.kill();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    animation.current = gsap.timeline({ onComplete: close })
      .to(panel.current, { opacity: 0, y: 28, scale: 0.985, duration: 0.24, ease: "power2.in" }, 0)
      .to(backdrop.current, { opacity: 0, duration: 0.24, ease: "power2.in" }, 0);
  }, [close, onCloseStart]);

  useLayoutEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(backdrop.current, { opacity: 0.78 });
        return;
      }
      animation.current = gsap.timeline()
        .fromTo(backdrop.current, { opacity: 0 }, { opacity: 0.78, duration: 0.26, ease: "power2.out" }, 0)
        .fromTo(panel.current, { opacity: 0, y: 28, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: "power3.out" }, 0)
        .fromTo(panel.current!.querySelectorAll("[data-dossier-part]"), { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.3, stagger: 0.045, ease: "power2.out" }, 0.1);
    });
    return () => { animation.current?.kill(); ctx.revert(); };
  }, []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    btn.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
      if (e.key === "Tab" && panel.current) {
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>("button, a[href]"));
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); previous?.focus(); };
  }, [requestClose]);

  return createPortal(<div className="fixed inset-0 flex items-center justify-center p-3 md:p-8" style={{ zIndex: 99999 }} data-lenis-prevent
    onMouseDown={e => e.target === e.currentTarget && requestClose()}>
    <div ref={backdrop} aria-hidden className="pointer-events-none absolute inset-0 bg-black opacity-0" style={{ backdropFilter: "blur(10px)" }} />
    <div ref={panel} role="dialog" aria-modal="true" aria-label={p.name}
      className="dossier-panel relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto border border-line bg-slate/95 shadow-2xl backdrop-blur-xl">
      <header data-dossier-part className="flex flex-wrap items-center gap-3 border-b border-line p-4 md:p-6">
        <span className="font-spec text-xs text-cal">{count(index + 1)} / {count(projects.length)}</span>
        <h2 className="flex-1 !text-[clamp(1.4rem,3vw,2.4rem)]">{p.name}</h2>
        {!p.comingSoon && <span className="border border-line px-2 py-1 font-spec text-xs text-mute">Showcase</span>}
        <div className="flex gap-2"><LinkSlot label="GitHub" url={p.githubUrl} /><LinkSlot label="Live" url={p.liveUrl} /></div>
        <button ref={btn} className="btn" onClick={requestClose} aria-label="Close dossier">Close (Esc)</button>
      </header>
      {p.comingSoon ? <div className="p-10 text-center font-display text-3xl">Coming Soon</div> :
        <div className="grid md:grid-cols-[1fr_1fr]">
          <div data-dossier-part className="flex min-w-0 flex-col border-b border-line bg-ink/60 md:border-r md:border-b-0">
            <div className="flex min-h-56 flex-1 items-center justify-center p-4">
              <div className="aspect-[4/3] w-full">{p.name === "offset.io"
                ? <img className="h-full w-full object-contain" src={offsetPreview === 0 ? "/project-previews/offset-io-overview.png" : "/project-previews/offset-io.png"}
                    alt={offsetPreview === 0 ? "offset.io carbon footprint overview" : "offset.io reduction opportunity"} />
                : <ProjectArt index={index} />}</div>
            </div>
            {p.name === "offset.io" && <div className="flex flex-wrap gap-2 px-4 pb-4" aria-label="Preview images">
              {["Overview", "Reduction opportunity"].map((label, i) => <button key={label} type="button" aria-pressed={offsetPreview === i}
                className={`border px-2 py-1 font-spec text-xs ${offsetPreview === i ? "border-cal text-cal" : "border-line text-mute"}`}
                onClick={() => setOffsetPreview(i)}>{label}</button>)}
            </div>}
            <div className="flex flex-wrap items-center gap-2 border-t border-line p-4 font-spec text-xs text-mute" aria-label="Project pipeline">
              {p.flow.map((s, i) => <span key={s} className="flex items-center gap-2">{i > 0 && <span className="text-cal">→</span>}{s}</span>)}
            </div>
          </div>
          <div data-dossier-part className="space-y-5 p-5 md:p-7">
            <p className="text-[15px] leading-relaxed">{p.text}</p>
            <div className="flex flex-wrap gap-2">{p.stack.map(s => <span key={s} className="border border-line px-2 py-1 font-spec text-xs text-cal">{s}</span>)}</div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-mute">{p.highlights.map(s => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>}
    </div>
  </div>, document.body);
}
