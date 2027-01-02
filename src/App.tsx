import ProfileCard from "./ProfileCard";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { chapters, projects, toolkit, experience, type Project } from "./data";
import { preloadSfx, playHandoff, setSfxMuted } from "./utils/sfxAudio";
import { playIntro, setIntroMuted, energy, disposeAmbientAudio } from "./utils/ambientAudio";
gsap.registerPlugin(ScrollTrigger);
import { Contours } from "./art";
import { ProjectArt } from "./ProjectArt";
import { Dossier } from "./Dossier";
import { glassButtonClass } from "./components/GlassButton";
import { Contact } from "./Contact";
import { IntroGate } from "./IntroGate";
import { PortfolioAssistant } from "./PortfolioAssistant";
import "./navbar.css";
import "./mobile-portrait.css";
const MQ = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const EMAIL = "uttamrawat2102004@gmail.com";

function Scope({ velocity }: { velocity: () => number }) {
  const ref = useRef<HTMLCanvasElement>(null), out = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!;
    let raf = 0, x = 0.5, y = 0.5, t = 0, v = 0;
    const move = (e: PointerEvent) => { x = e.clientX / innerWidth; y = e.clientY / innerHeight; };
    addEventListener("pointermove", move);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      const d = devicePixelRatio, w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      v += (Math.min(Math.abs(velocity()), 60) - v) * 0.1;
      const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      if (!still) t += 0.03 + v * 0.006;
      g.fillStyle = "rgba(146,155,170,.35)";
      for (let i = 0; i * 8 < w; i++) g.fillRect(i * 8, h - (i % 10 ? 5 : 14), 1, 14);
      const wave = (color: string, shift: number, k: number) => {
        g.strokeStyle = color; g.beginPath();
        for (let i = 0; i <= w; i += 3) g.lineTo(i, h * 0.45 + Math.sin(i * (0.01 + x * 0.04) + t + shift) * k * (0.12 + (1 - y) * 0.18 + v / 200 + energy()) * h * Math.exp(-(((i / w - x) * 2.2) ** 2)) + Math.sin(i * 0.11 - t * 2) * 2);
        g.stroke();
      };
      wave("rgba(146,155,170,.35)", 1.8, 0.7); wave("#38B2AC", 0, 1);
      g.fillStyle = "rgba(229,234,240,.35)"; g.fillRect(x * w, 0, 1, h);
      g.fillStyle = "#E5EAF0"; g.fillRect(p * (w - 2), h - 20, 2, 20);
      out.current!.textContent = `x ${x.toFixed(3)}  y ${y.toFixed(3)}  Δv ${v.toFixed(1)}  scroll ${(p * 100).toFixed(1).padStart(5, "0")}%`;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, [velocity]);
  return <div className="border-y border-line"><canvas ref={ref} className="block h-[24vh] w-full" /><p ref={out} className="border-t border-line py-2 font-spec text-xs text-mute whitespace-pre-wrap" /></div>;
}

export default function App() {
  useEffect(() => () => disposeAmbientAudio(), []);
  const [gate, setGate] = useState<"closed" | "parting" | "gone">("closed");
  const [sound, setSound] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const navLinksRef = useRef<HTMLDivElement>(null);
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isDossierClosing, setIsDossierClosing] = useState(false);
  const isDossierActive = Boolean(activeProject || isDossierClosing);
  const [milestone, setMilestone] = useState(0);
  const [slide, setSlide] = useState(0);
  const root = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null);
  const lenis = useRef<Lenis>(), go = useRef((_: number) => {}), jump = useRef((_: number) => {});
  const velocity = useRef(() => lenis.current?.velocity ?? 0).current;
  const close = useRef(() => { setActiveProject(null); setIsDossierClosing(false); }).current;
  const startDossierClose = useRef(() => setIsDossierClosing(true)).current;

  const enter = (music: boolean) => {
    preloadSfx(); setSound(music); setSfxMuted(!music);
    if (music) playIntro();
    setGate("parting"); setTimeout(() => setGate("gone"), 950);
  };
  const replayIntro = () => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    setGate("closed");
  };
  const toggle = () => { const on = !sound; setSound(on); setSfxMuted(!on); setIntroMuted(!on); if (on) { preloadSfx(); playIntro(); } };

  useLayoutEffect(() => {
    const links = navLinksRef.current, indicator = navIndicatorRef.current;
    if (!links || !indicator) return;
    const align = () => {
      const active = links.querySelector<HTMLElement>('.nav-link[data-active="true"]');
      indicator.style.opacity = active ? "1" : "0";
      if (active) {
        const width = active.offsetWidth + 16;
        indicator.style.width = `${width}px`;
        indicator.style.transform = `translate3d(${active.offsetLeft - 8}px, -50%, 0)`;
      }
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(links);
    links.querySelectorAll(".nav-link").forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [chapter]);

  useEffect(() => {
    const locked = gate === "closed" || isDossierActive;
    document.documentElement.style.overflow = locked ? "hidden" : "";
    locked ? lenis.current?.stop() : lenis.current?.start();
  }, [gate, isDossierActive]);
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [projects]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setNavScrolled(window.scrollY >= 80);
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => { window.removeEventListener("scroll", scroll); cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (!mobileMenu) return;
    const outside = (e: PointerEvent) => { if (e.target instanceof Node && !navRef.current?.contains(e.target)) setMobileMenu(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileMenu(false); };
    const portrait = matchMedia("(max-width: 767px) and (orientation: portrait) and (pointer: coarse)");
    const resize = () => { if (!portrait.matches) setMobileMenu(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    portrait.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
      portrait.removeEventListener("change", resize);
    };
  }, [mobileMenu]);
  useEffect(() => { if (isDossierActive || gate !== "gone") setMobileMenu(false); }, [isDossierActive, gate]);
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    } catch { /* Fullscreen can be unavailable in embedded browsers. */ }
  }, []);
  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "f" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest("input, textarea, select"))) return;
      e.preventDefault();
      void toggleFullscreen();
    };
    sync();
    document.addEventListener("fullscreenchange", sync);
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", sync); };
  }, [toggleFullscreen]);

  useLayoutEffect(() => {
    const el = root.current!, mm = gsap.matchMedia(el);
    let stageST: ScrollTrigger | undefined, workST: ScrollTrigger | undefined, toolST: ScrollTrigger | undefined;
    let current = 0;
    const top = (id: string) => el.querySelector("#" + id)!.getBoundingClientRect().top + scrollY;
    const bounds = () => chapters.map(([id], i) => i === 0 ? 0
      : id === "about" && stageST ? (stageST.start + stageST.end) / 2
      : (id === "work" && workST ? workST.start : top(id)) - innerHeight / 2);
    const track = () => {
      const b = bounds();
      let i = 0; b.forEach((y, n) => { if (scrollY >= y) i = n; });
      const end = b[i + 1] ?? document.documentElement.scrollHeight - innerHeight;
      bar.current!.style.transform = `scaleY(${gsap.utils.clamp(0, 1, (scrollY - b[i]) / Math.max(1, end - b[i]))})`;
      if (i !== current) { current = i; setChapter(i); playHandoff(); }
    };

    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const l = smooth ? new Lenis() : undefined;
    lenis.current = l;
    l?.stop();
    l?.on("scroll", () => { ScrollTrigger.update(); track(); });
    if (!l) addEventListener("scroll", track);
    const tick = (t: number) => l?.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);

    mm.add(MQ, () => {
      const pin = (trigger: string, end: string) => ({ trigger, start: "top top", end, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true });
      const a = gsap.timeline({ scrollTrigger: pin(".stage", "+=140%"), defaults: { ease: "none" } })
        .to(".hero", { filter: "blur(14px)", scale: 0.88, autoAlpha: 0 }, 0)
        .fromTo(".about", { scale: 1.12, autoAlpha: 0 }, { scale: 1, autoAlpha: 1 }, 0.3)
        .fromTo(".bio", { x: -80 }, { x: 0 }, 0.5).fromTo(".edu", { x: 80 }, { x: 0 }, 0.5)
        .fromTo(".about .contours", { yPercent: 8 }, { yPercent: -8, duration: 1.5 }, 0);
      stageST = a.scrollTrigger;

      const t = el.querySelector<HTMLElement>(".track")!;
      const dist = () => t.scrollWidth - t.parentElement!.clientWidth;
      const skew = gsap.quickTo(".card", "skewX", { duration: 0.3 });
      const settle = () => { skew(0); };
      let idx = 0;
      const h = gsap.to(t, { x: () => -dist(), ease: "none", scrollTrigger: { ...pin("#work", `+=${Math.max(1, projects.length - 1) * (250 / 3)}%`), onUpdate: (s) => {
        skew(gsap.utils.clamp(-4, 4, s.getVelocity() / -400));
        const n = Math.round(s.progress * Math.max(0, projects.length - 1));
        if (n !== idx) { idx = n; setSlide(n); playHandoff(); }
      } } });
      workST = h.scrollTrigger;
      ScrollTrigger.addEventListener("scrollEnd", settle);
      gsap.utils.toArray<HTMLElement>(".card").forEach((c) => {
        const st = { trigger: c, containerAnimation: h, start: "left 95%", end: "left 45%", scrub: true };
        gsap.fromTo(c, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: st });
        gsap.fromTo(c.querySelector(".art"), { xPercent: 8 }, { xPercent: -8, ease: "none", scrollTrigger: { ...st, start: "left right", end: "right left" } });
      });
      jump.current = (i) => {
        const s = workST!;
        const y = s.start + (i / Math.max(1, projects.length - 1)) * (s.end - s.start);
        l ? l.scrollTo(y) : window.scrollTo(0, y);
      };

      const k = gsap.timeline({ scrollTrigger: pin("#toolkit", "+=120%") })
        .fromTo(".iris", { clipPath: "inset(45% 45% 45% 45%)" }, { clipPath: "inset(0% 0% 0% 0%)" })
        .fromTo(".layer", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", stagger: 0.4 });
      toolST = k.scrollTrigger;

      gsap.timeline({ scrollTrigger: { trigger: "#contact", start: "top bottom", end: "top top", scrub: 0.7 }, defaults: { ease: "none" } })
        .fromTo(".bandA", { yPercent: 0 }, { yPercent: -101 }, 0)
        .fromTo(".bandB", { yPercent: 0 }, { yPercent: 101 }, 0)
        .from(".dock", { scale: 1.08 }, 0);

      return () => { stageST = workST = toolST = undefined; jump.current = () => {}; ScrollTrigger.removeEventListener("scrollEnd", settle); };
    });
    const ctx = gsap.context(() => {
      gsap.fromTo(".spine", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 60%", end: "bottom 60%", scrub: 0.7 } });
      gsap.utils.toArray<HTMLElement>(".mile").forEach((m, i) => ScrollTrigger.create({ trigger: m, start: "top 35%", end: "bottom 35%", onToggle: (s) => s.isActive && setMilestone(i) }));
    }, el);

    go.current = (i) => {
      const id = chapters[i][0];
      const y = i === 0 ? 0 : id === "about" && stageST ? stageST.end : id === "work" && workST ? workST.start
        : id === "toolkit" && toolST ? toolST.end : top(id);
      l ? l.scrollTo(y) : scrollTo(0, y);
    };
    let timer = 0;
    const refresh = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
    const resize = () => { clearTimeout(timer); timer = window.setTimeout(refresh, 200); };
    addEventListener("resize", resize); addEventListener("load", refresh);
    let alive = true;
    document.fonts.ready.then(() => alive && refresh());
    return () => {
      alive = false; clearTimeout(timer);
      removeEventListener("resize", resize); removeEventListener("load", refresh); removeEventListener("scroll", track);
      gsap.ticker.remove(tick); ctx.revert(); mm.revert(); l?.destroy();
    };
  }, []);

  return (
    <>
      <nav ref={navRef} className="portfolio-nav fixed inset-x-3 top-3 z-40 items-center px-4 py-2 text-sm"
        data-scrolled={navScrolled ? "true" : "false"}
        data-dossier-open={isDossierActive ? "true" : undefined}
        style={{ opacity: isDossierActive || gate !== "gone" ? 0 : 1, visibility: isDossierActive || gate !== "gone" ? "hidden" : "visible", pointerEvents: isDossierActive || gate !== "gone" ? "none" : "auto" }}>
        <button className="font-display" onClick={replayIntro}>UTTAM RAWAT</button>
        <div className="nav-links" ref={navLinksRef}>{chapters.slice(1).map(([id, n], i) => <button key={id} className="nav-link" data-active={chapter === i + 1 ? "true" : "false"} aria-current={chapter === i + 1 ? "location" : undefined} onClick={() => go.current(i + 1)}>{n}</button>)}<span ref={navIndicatorRef} className="nav-indicator" aria-hidden /></div>
        <div className="nav-controls">
          <button className="nav-audio" onClick={toggle} aria-pressed={sound}>Audio {sound ? "on" : "off"}</button>
          <button type="button" className="mobile-menu-toggle" aria-label={mobileMenu ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenu} aria-controls="mobile-nav-menu" onClick={() => setMobileMenu(v => !v)}>
            <span /><span /><span />
          </button>
        </div>
        {mobileMenu && <div id="mobile-nav-menu" className="mobile-nav-menu">
          {chapters.slice(1).map(([id, n], i) => <button key={id} data-active={chapter === i + 1 ? "true" : "false"}
            aria-current={chapter === i + 1 ? "location" : undefined} onClick={() => { setMobileMenu(false); go.current(i + 1); }}>{n}</button>)}
        </div>}
      </nav>
      <div className="fixed right-2 top-1/2 z-30 hidden -translate-y-1/2 md:block font-spec text-[10px]">
        {chapters.map(([id, n], i) => <button key={id} aria-label={n} className={`block w-8 border-t py-3 text-right ${chapter === i ? "text-cal border-cal" : "text-mute border-line"}`} onClick={() => go.current(i)}>0{i}</button>)}
        <span className="block h-16 w-px mx-auto bg-line"><span ref={bar} className="block h-full bg-cal origin-top scale-y-0" /></span>
      </div>

      <main ref={root}>
        <div className="stage">
          <div id="top"><section className="hero sec flex min-h-screen flex-col justify-end gap-8">
            <div className="grid items-end gap-8 md:items-start md:grid-cols-[3fr_1fr]">
              <div>
                <h1 className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.98] tracking-tight text-balance">Don't Assume it Works, <span className="hero-headline-accent">Prove it</span></h1>
                <p className="mt-4 font-spec text-xs text-[#929BAA]">B.Tech CSE · AI &amp; Full-Stack</p>
              </div>
              <div><ProfileCard className="hero-profile" avatarUrl="/profile.webp" name="Uttam Rawat" title="AI Engineer / Software Developer" handle="uttamrawat" status="Online" showUserInfo onContactClick={() => { window.location.href = `mailto:${EMAIL}`; }} /></div>
            </div>
            <Scope velocity={velocity} />
          </section></div>
          <div id="about"><section className="about sec isolate grid min-h-screen content-center gap-12 md:grid-cols-2">
            <Contours />
            <div className="bio">
              <p className="profile-label">01 / PROFILE</p>
              <h2>About</h2>
              <div className="profile-intro">
                <p>I'm Uttam Rawat, a final-year Computer Science student at THDC-IHET, graduating in 2027.</p>
                <p>I build AI-powered and full-stack applications, focusing on RAG systems, LLM applications, and practical AI for real-world problems.</p>
                <p>My work spans local and cloud-based LLMs, retrieval pipelines, and applications combining data processing, backend logic, and interactive interfaces. I'm interested in the process behind an AI system's output.</p>
              </div>
              <div className="profile-interests">
                <h3>AREAS OF INTEREST</h3>
                <ul>
                  {["AI Engineering", "RAG Systems", "LLM Applications", "Full-stack Development", "Workflow Automation"].map(interest => <li key={interest}>{interest}</li>)}
                </ul>
              </div>
            </div>
            <div className="edu">
              <p className="education-label">EDUCATION</p>
              <article className="education-entry">
                <h3><span className="education-index">01</span><span className="education-title">B.Tech in Computer Science and Engineering</span></h3>
                <p className="education-institution"><span className="institution-name">THDC Institute of Hydropower Engineering and Technology</span><br />Tehri, Uttarakhand</p>
                <div className="education-meta"><span>2023 – 2027</span><span>CGPA <strong>6.77 / 10</strong></span></div>
              </article>
              <article className="education-entry">
                <h3><span className="education-index">02</span><span className="education-title">Senior Secondary (CBSE)</span></h3>
                <p className="education-institution"><span className="institution-name">Jawahar Navodaya Vidyalaya, Dehradun</span></p>
                <div className="education-meta"><span>2022</span><span>Percentage <strong>90.2%</strong></span></div>
              </article>
              <article className="education-entry">
                <h3><span className="education-index">03</span><span className="education-title">Secondary (CBSE)</span></h3>
                <p className="education-institution"><span className="institution-name">Jawahar Navodaya Vidyalaya, Dehradun</span></p>
                <div className="education-meta"><span>2020</span><span>Percentage <strong>94.0%</strong></span></div>
              </article>
            </div>
          </section></div>
        </div>

        <section id="work" className="sec pin">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2>Selected work</h2>
            <div className="hidden md:flex items-center gap-2 font-spec text-xs">{projects.map((p, i) => <button key={p.name} aria-label={`Show ${p.name}`} className={`h-3 w-3 border ${slide === i ? "border-cal bg-cal" : "border-mute"}`} onClick={() => jump.current(i)} />)}<span className="ml-4">{String(slide + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span></div>
          </div>
          <div className="mt-6"><div className="track">
            {projects.map((p, i) => <article key={p.name} className="card">
              <button className={`frame group ${i % 2 ? "flip" : ""}`} onClick={() => setActiveProject(p)}>
                <span className="view"><span className="art"><ProjectArt index={i} /></span>{["left-2 top-2 border-l border-t","right-2 top-2 border-r border-t","left-2 bottom-2 border-l border-b","right-2 bottom-2 border-r border-b"].map((k) => <i key={k} className={`absolute h-4 w-4 border-paper ${k}`} />)}</span>
                  <span className="flex flex-col justify-end p-6 md:p-8"><span className="font-spec text-xs text-cal">{String(i + 1).padStart(2, "0")}</span><h3 className="mt-3 text-[clamp(1.6rem,2.8vw,3rem)]">{p.name}</h3>{p.meta && <span className="mt-3 font-spec text-xs text-mute">{p.meta}</span>}{p.text && <span className="mt-4 max-w-[62ch] text-[15px]">{p.text}</span>}<span className={glassButtonClass("secondary", "mt-6 self-start px-4 py-2 text-sm")}>Open dossier</span></span>
              </button>
            </article>)}
          </div></div>
        </section>

        <section id="toolkit" className="sec pin"><div className="iris">
          <h2>Toolkit</h2>
          <div className="mt-5">{toolkit.map(([layer, items]) => <div key={layer} className="layer grid border-t border-line py-2 md:grid-cols-[9rem_1fr]">
              <h3 className="text-sm">{layer}</h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))]">{items.map((s) =>
                <span key={s} className={`tile whitespace-nowrap transition-colors hover:bg-slate hover:text-cal ${s.length > 17 ? "col-span-2" : ""}`}>{s}</span>)}</div>
            </div>)}</div>
        </div></section>

        <section id="experience" className="sec grid gap-12 md:grid-cols-[1fr_2fr]">
          <div className="md:sticky md:top-28 self-start"><h2 className="!text-[clamp(2.2rem,3.4vw,4rem)]">Experience</h2>
            <p className="mt-8 font-display text-[clamp(4rem,8vw,8rem)] leading-none">{experience[milestone].year}</p><p className="mt-4 border-t border-line pt-3 font-spec text-xs">0{milestone + 1} / {String(experience.length).padStart(2, "0")}, {experience[milestone].timeline}</p>
          </div>
          <div className="timeline relative pl-10">
            <svg className="spine absolute left-0 top-0 h-full w-2" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden><path d="M1 0V100" stroke="#38e8ff" vectorEffect="non-scaling-stroke" /></svg>
            {experience.map(({ timeline, title, organization, credential, highlights }, i) => <article key={title} className={`mile relative min-h-[45vh] border-t border-line py-8 ${i % 2 ? "md:pl-[18%]" : ""}`}>
              <i className={`absolute -left-10 top-0 h-px w-8 ${milestone === i ? "bg-cal" : "bg-mute"}`} />
              <div className="flex flex-wrap items-center gap-2 font-spec text-xs text-mute">
                <span>0{i + 1}</span><span className="border border-line px-2 py-1">{timeline}</span>
              </div>
              <h3 className="cursor-target mt-4 inline-block font-display text-[clamp(1.5rem,2.6vw,2.6rem)]">{title}</h3>
              <p className="mt-3 max-w-[62ch] text-[15px] font-normal text-[#9ca3af]">{organization.split(/(1M1B \(1 Million for 1 Billion\)|Pegasystems Worldwide India Pvt\. Ltd\.|TheSmartBridge|Edunet Foundation|IBM SkillsBuild|Shell India Markets Private Limited|AICTE)/g).map((part, index) =>
                index % 2 ? <span key={index} className="font-semibold text-[#38E8FF]">{part}</span> : part
              )}</p>
              {credential && <p className="mt-3 inline-block max-w-full break-all border border-line px-2 py-1 font-spec text-xs text-mute">{credential.label} {credential.id}</p>}
              <p className="mt-4 max-w-[62ch] text-[15px]">{highlights}</p>
            </article>)}
          </div>
        </section>

        <section id="contact" className="sec relative flex min-h-screen items-center overflow-hidden">
          <Contact email={EMAIL} backToTop={() => go.current(0)} />
          <div aria-hidden className="bandA pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b border-line bg-ink hidden md:motion-safe:block" />
          <div aria-hidden className="bandB pointer-events-none absolute inset-x-0 bottom-0 h-1/2 border-t border-line bg-ink hidden md:motion-safe:block" />
        </section>
      </main>

      {gate !== "gone" && <div className="fixed inset-0 z-50">
        <div className="blade top-0" style={{ transform: gate === "parting" ? "translateX(-100%)" : "", background: gate === "closed" ? "transparent" : undefined }} />
        <div className="blade bottom-0" style={{ transform: gate === "parting" ? "translateX(100%)" : "", background: gate === "closed" ? "transparent" : undefined }} />
        {gate === "closed" && <IntroGate sound={sound} toggleSound={toggle} enter={() => enter(sound)} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />}
      </div>}
      {activeProject && <Dossier p={activeProject} close={close} onCloseStart={startDossierClose} />}
      <PortfolioAssistant hidden={gate !== "gone" || isDossierActive} />
    </>
  );
}

