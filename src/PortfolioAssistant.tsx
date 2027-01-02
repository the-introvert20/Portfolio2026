import { Component, lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./portfolio-assistant.css";
import { GlassButton } from "./components/GlassButton";

const ParticleMorphOrb = lazy(() => import("./components/ui/ParticleMorphOrb"));
const prompts = [
  "What are Uttam's best AI projects?",
  "Tell me about his internships",
  "How can I contact him?",
];
type Message = { role: "user" | "assistant"; content: string };

class OrbBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <span className="assistant-orb-fallback" /> : this.props.children; }
}

export function PortfolioAssistant({ hidden }: { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (hidden) {
      request.current?.abort();
      request.current = null;
      setLoading(false);
      setOpen(false);
    }
  }, [hidden]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, loading, error, open]);
  useEffect(() => { if (open && !hidden) field.current?.focus(); }, [open, hidden]);
  useEffect(() => {
    if (!open || hidden) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, hidden]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || request.current || hidden) return;
    const next: Message[] = [...messages, { role: "user", content }].slice(-19) as Message[];
    const controller = new AbortController();
    let timedOut = false;
    const timeout = window.setTimeout(() => { timedOut = true; controller.abort(); }, 15000);
    request.current = controller;
    setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const response = await fetch(import.meta.env.VITE_CHAT_API_URL || "/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }), signal: controller.signal,
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(detail?.error || `Assistant request failed (HTTP ${response.status}). Please try again.`);
      }
      const data = await response.json() as { reply?: string };
      if (!data.reply) throw new Error("The assistant returned an empty response.");
      if (!controller.signal.aborted) setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      if (timedOut) setError("The assistant timed out. Please try again.");
      else if (!controller.signal.aborted) setError(err instanceof Error && err.message !== "Failed to fetch"
        ? err.message : "Couldn't connect to the assistant. Please try again.");
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) { request.current = null; setLoading(false); }
    }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void send(input); };
  return <div className="assistant-widget" aria-hidden={hidden} style={{
    opacity: hidden ? 0 : 1, visibility: hidden ? "hidden" : "visible", pointerEvents: hidden ? "none" : "auto",
  }}>
    {!hidden && <>
      {open && <section className="assistant-drawer" aria-label="Ask AI about Uttam" onWheel={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
        <header><div><strong>// ASK UTTAM AI</strong><small>Portfolio assistant</small></div>
          <GlassButton variant="utility" onClick={() => { setOpen(false); trigger.current?.focus(); }} aria-label="Close chat">×</GlassButton></header>
        <div ref={log} className="assistant-log chat-scroll-hidden" role="log" aria-live="polite">
          {!messages.length && <p className="assistant-welcome">Ask me about Uttam’s projects, experience or contact details.</p>}
          {messages.map((m, i) => <p key={i} className={`assistant-message ${m.role}`}>{m.content}</p>)}
          {loading && <p className="assistant-thinking">Thinking<span>…</span></p>}
          {error && <p className="assistant-error" role="alert">{error}</p>}
        </div>
        <div className="assistant-chips">{prompts.map(p => <GlassButton variant="utility" key={p} disabled={loading} onClick={() => void send(p)}>{p}</GlassButton>)}</div>
        <form onSubmit={submit}><input ref={field} value={input} onChange={e => setInput(e.target.value)} maxLength={3000}
          placeholder="Ask a question…" aria-label="Message the portfolio assistant" />
          <GlassButton variant="primary" type="submit" disabled={loading || !input.trim()}>Send</GlassButton></form>
      </section>}
      <button ref={trigger} type="button" className={`assistant-trigger ${loading ? "thinking" : ""}`}
        aria-label="Ask AI about Uttam" title="Ask AI about Uttam" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <span className="assistant-orb" aria-hidden>
          <OrbBoundary><Suspense fallback={<span className="assistant-orb-fallback" />}><ParticleMorphOrb size={67} /></Suspense></OrbBoundary>
        </span>
      </button>
    </>}
  </div>;
}
