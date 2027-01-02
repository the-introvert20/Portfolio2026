import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./rotate-device.css";

const portraitTouch = "(max-width: 767px) and (orientation: portrait) and (pointer: coarse), (max-width: 767px) and (orientation: portrait) and (hover: none)";
const storageKey = "portfolio-portrait-dismissed";

export function RotateDevice() {
  const [matches, setMatches] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(storageKey) === "true"; } catch { return false; }
  });
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const query = matchMedia(portraitTouch);
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const visible = matches && !dismissed;
  useEffect(() => {
    if (!visible) return;
    const previous = document.activeElement as HTMLElement | null;
    button.current?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key === "Tab") { e.preventDefault(); button.current?.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => { document.removeEventListener("keydown", trap); previous?.focus(); };
  }, [visible]);
  if (!visible) return null;
  const continuePortrait = () => {
    try { sessionStorage.setItem(storageKey, "true"); } catch { /* State still dismisses the overlay. */ }
    setDismissed(true);
  };
  return createPortal(
    <div className="rotate-overlay" role="dialog" aria-modal="true" aria-labelledby="rotate-title" aria-describedby="rotate-description">
      <div className="rotate-panel">
        <svg className="rotate-phone" aria-hidden viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="15" y="7" width="18" height="34" rx="3" /><path d="M22 36h4M7 23a17 17 0 0 1 9-15M8 16l-1 7 7-1M41 25a17 17 0 0 1-9 15m8-8 1-7-7 1" />
        </svg>
        <h2 id="rotate-title">ROTATE FOR FULL EXPERIENCE</h2>
        <p id="rotate-description">This portfolio is built for landscape view and scroll animations.</p>
        <button ref={button} type="button" onClick={continuePortrait}>CONTINUE IN PORTRAIT</button>
      </div>
    </div>, document.body
  );
}
