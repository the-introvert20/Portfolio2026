import { useEffect, useRef, useState } from "react";
import { links } from "./data";
import { GlassButton, glassButtonClass } from "./components/GlassButton";
import "./contact.css";

type IconName = "copy" | "github" | "linkedin" | "x" | "file" | "arrow" | "download";
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    copy: <><rect x="8" y="7" width="12" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2" /></>,
    github: <><path d="M9 19c-4 1-4-2-6-2m12 5v-4a4 4 0 0 0-1-3c3-.3 6-1.5 6-6a5 5 0 0 0-1.4-3.5c.2-.8.2-2-.2-3.5 0 0-1.2-.4-3.8 1.4a13 13 0 0 0-6.8 0C5.2 3.6 4 4 4 4c-.4 1.5-.4 2.7-.2 3.5A5 5 0 0 0 2.4 11c0 4.5 3 5.7 6 6a4 4 0 0 0-.9 3v2" /></>,
    linkedin: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 10v7m0-10v.2m4 9.8v-7m0 3a3 3 0 0 1 6 0v4" /></>,
    x: <><path d="M4 4h4l12 16h-4L4 4Zm16 0L4 20" /></>,
    file: <><path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7" /></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />,
  };
  return <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function Contact({ email, backToTop }: { email: string; backToTop: () => void }) {
  const [copyState, setCopyState] = useState("");
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setCopyState("Copied"); }
    catch { setCopyState("Copy unavailable"); }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyState(""), 2200);
  };
  const rows: { title: string; subtitle: string; icon: IconName; url?: string }[] = [
    { title: "GitHub", subtitle: "github.com/the-introvert20", icon: "github", url: links.github || "https://github.com/the-introvert20" },
    { title: "LinkedIn", subtitle: "linkedin.com/in/uttam-rawat", icon: "linkedin", url: links.linkedin || "https://www.linkedin.com/in/uttam-rawat" },
    { title: "Twitter / X", subtitle: "twitter.com/uttamrawat", icon: "x" },
    { title: "Resume / CV", subtitle: "Download PDF", icon: "file", url: links.resume },
  ];
  return <div className="dock contact-frame">
    <i aria-hidden className="contact-corner tl" /><i aria-hidden className="contact-corner tr" />
    <i aria-hidden className="contact-corner bl" /><i aria-hidden className="contact-corner br" />
    <header className="contact-meta"><div><strong>05 // CONTACT</strong><i className="contact-dot" /> GET IN TOUCH</div><span>45°N</span></header>
    <div className="contact-columns">
      <div className="contact-main">
        <h2>Let's build<br />something<br /><span>provable.</span></h2>
        <div className="contact-email">
          <span>EMAIL</span>
          <div><a href={`mailto:${email}`}>{email}</a><button type="button" onClick={copy} aria-label="Copy email"><Icon name="copy" /></button></div>
        </div>
        <div className="contact-actions">
          <a className={glassButtonClass("primary", "contact-email-cta")} href={`mailto:${email}`}>Send Email ↗</a>
          <GlassButton variant="secondary" onClick={copy}>{copyState || "Copy Email"} <Icon name="copy" /></GlassButton>
          <GlassButton variant="secondary" onClick={backToTop}>Back to Top ↑</GlassButton>
        </div>
        <span className="sr-only" role="status">{copyState}</span>
      </div>
      <aside className="contact-connect">
        <header><strong>// CONNECT</strong><span>AVAILABILITY</span></header>
        <div className="contact-connect-body">
          <div className="contact-availability"><i className="contact-dot" /> AVAILABLE FOR ROLES &amp; COLLABS</div>
          <dl><div><dt>LOCATION</dt><dd>India · UTC+5:30</dd></div><div><dt>ROLE</dt><dd>AI Engineer / Developer</dd></div></dl>
          <div className="contact-links">{rows.map(row => {
            const content = <><Icon name={row.icon} /><span><strong>{row.title}</strong><small>{row.subtitle}</small></span><Icon name={row.icon === "file" ? "download" : "arrow"} /></>;
            return row.url ? <a key={row.title} className={glassButtonClass("secondary", "contact-link-glass")} href={row.url} {...(row.icon === "file" && row.url.startsWith("/") ? { download: "Uttam-Rawat-Resume.pdf" } : { target: "_blank", rel: "noopener noreferrer" })}>{content}</a>
              : <div key={row.title} aria-disabled="true" className={glassButtonClass("secondary", "contact-link-glass unavailable")}>{content}</div>;
          })}</div>
          <svg className="contact-wave" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden>
            {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M${i * 10} 0v34`} />)}
            {[0, 8, 16, 24, 33].map(y => <path key={y} d={`M0 ${y}h300`} />)}
            <path className="wave-line" d="M0 16 Q12 9 25 17 T50 18 T75 12 T100 20 T125 13 T150 18 T175 14 T200 19 T225 13 T250 17 T275 14 T300 16" />
          </svg>
        </div>
      </aside>
    </div>
    <footer className="contact-meta"><span>© 2027 UTTAM RAWAT · DESIGNED &amp; BUILT TO PROVE</span><span>DEHRADUN, IN · UTC+5:30</span></footer>
  </div>;
}
