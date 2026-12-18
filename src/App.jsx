import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import { CERT_IMAGES } from "./assets.js";
import { T, FONT, TYPE, SHADOW, EASE, THEME_CSS, RAW } from "./theme.js";
import { CONTACT_LINKS, EXPERIENCE, EDUCATION, SKILL_BARS, PROJECTS, PROJECT_FILTERS, ORGS, CERTS, ACHIEVEMENTS, INTERESTS, PHILOSOPHY, GOALS } from "./data.js";
import { useReducedMotion, useIsMobile, useReveal, Reveal, Decode, Magnetic, MOTION_CSS } from "./motion.jsx";
import { Smoke } from "./fluid.jsx";
import { CarScene, CAR_CSS } from "./car.jsx";
import { Mockup } from "./mockups.jsx";

// the current résumé: the hash changes with every rebuild of the PDF, so no
// one is handed a cached older copy ("Download" saves it, "Résumé" opens it)
const RESUME_URL = `/Surya_J_Resume.pdf?v=${typeof __RESUME_V__ === "undefined" ? "1" : __RESUME_V__}`;

const FEATURED_IDS = new Set(["01", "02", "03", "05", "07", "09"]);
const STACK_CATS = new Set(["Languages", "Frameworks", "Backend", "Data", "AI / GenAI", "Deployment"]);
const MENU = [
  ["Home", "top"],
  ["About", "overview"],
  ["What I do", "services"],
  ["Experience", "experience"],
  ["Background", "background"],
  ["Projects", "projects"],
  ["Credentials", "credentials"],
  ["Contact", "contact"],
];

const SERVICES = [
  ["Android Applications", "Kotlin · Jetpack Compose", "Native Kotlin clients on MVVM and Coroutines, with encrypted local storage. Mconnect and the Aivida field apps."],
  ["Web Platforms", "Next.js · React · TypeScript", "Next.js and TypeScript platforms with live backends and generated reports. Manju PMS and Travel Desk."],
  ["Backend Services", "Go · Python · FastAPI", "Go and Python services that scale apart from the apps they serve. Airix Geo Tracking and Mentorix."],
  ["Realtime Systems", "Convex · Firebase", "Live state shared across web and mobile. Manju PMS runs on a real-time Convex backend."],
  ["Geospatial & Live Tracking", "PostGIS · TimescaleDB · Redis", "Location ingestion, trip sessions and tamper checks on PostGIS and TimescaleDB, with Redis for live state."],
  ["AI & ML Systems", "Generative AI · Prompting · ML", "RandomForest career prediction in Mentorix and an AI sales assistant inside Manju PMS."],
  ["Design Systems", "Tokens · Theming · Components", "Semantic colour tokens, so every screen themes light and dark from one source."],
  ["APIs & Integrations", "REST · Webhooks · WhatsApp", "REST APIs, webhooks and WhatsApp flows, like the token-scoped driver links in Travel Desk."],
  ["Cross-platform Apps", "Flutter · Firebase", "Flutter with Firebase where one codebase has to cover both Android and iOS."],
  ["Deployment", "Vercel · Render · Docker", "Vercel, Render and Docker, with separate stacks per brand so one cannot take the other down."],
];

const COLUMN = 1000;   // the width at which content moves into its own column

let scrollAnim = 0;
function scrollPanelTo(body, targetTop) {
  if (!body) return;
  cancelAnimationFrame(scrollAnim);
  const max = Math.max(0, body.scrollHeight - body.clientHeight);
  const to = Math.max(0, Math.min(targetTop, max));
  const from = body.scrollTop;
  const dist = to - from;
  if (Math.abs(dist) < 2) { body.scrollTop = to; return; }
  const dur = Math.min(720, Math.max(320, Math.abs(dist) * 0.24));
  const t0 = performance.now();
  const stop = () => {
    cancelAnimationFrame(scrollAnim);
    scrollAnim = 0;
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
  };
  window.addEventListener("wheel", stop, { passive: true, once: true });
  window.addEventListener("touchstart", stop, { passive: true, once: true });
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    body.scrollTop = from + dist * e;
    if (p < 1) scrollAnim = requestAnimationFrame(step);
    else { body.scrollTop = to; stop(); }
  };
  scrollAnim = requestAnimationFrame(step);
}

/* ─── CSS ─────────────────────────────────────────────────── */
const CSS = `
  *{box-sizing:border-box;margin:0;padding:0}
  html{background:#05080f;scroll-behavior:smooth;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:clip}
  body{background:#05080f;color:${T.ink};font-family:${FONT.sans};overflow-x:clip}
  ::selection{background:${T.blue};color:${T.surface}}
  a{color:inherit;text-decoration:none}
  button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
  img{max-width:100%;display:block}
  :focus-visible{outline:2px solid ${T.blue};outline-offset:3px;border-radius:6px}

  .wrap{max-width:1320px;margin:0 auto;padding:0 clamp(1.25rem,4vw,3.5rem);position:relative}
  .sec{position:relative;padding:clamp(2.6rem,5vw,4.2rem) 0;overflow:clip;background:transparent}
  .sec > .wrap{background:transparent;border:0;border-radius:0;padding-block:clamp(1.2rem,2.4vw,2rem);box-shadow:none}

  @media (min-width:${COLUMN}px){
    main{width:min(34rem,38vw);margin-left:clamp(1.5rem,4vw,4rem)}
    .sec > .wrap{padding-inline:clamp(1.4rem,2vw,2rem)}
  }

  .pill{display:inline-flex;align-items:center;gap:.4rem;font-family:${FONT.mono};font-weight:500;font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;padding:.36rem .72rem;border-radius:999px;background:${T.blue};color:#fff}
  .pill-soft{background:${T.tint};color:${T.blueDeep}}
  .mono{font-family:${FONT.mono};text-transform:uppercase;letter-spacing:.04em}
  .cap{font-family:${FONT.mono};font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:${T.muted}}

  /* display: condensed caps, with a serif italic lead-in for contrast */
  .disp{font-family:${FONT.display};font-weight:600;text-transform:uppercase;line-height:.84;letter-spacing:.004em;color:${T.ink}}
  .disp em{font-family:${FONT.serif};font-weight:400;font-style:italic;text-transform:none;letter-spacing:-.01em;color:${T.blue}}
  .hook{display:inline-block;width:.42em;height:.082em;min-height:2px;margin:0 .34em .17em 0;border-radius:.04em;background:${T.blue};vertical-align:middle}
  .hook-row{width:1.1em;height:.1em;margin-right:.5em}

  .drawer{display:grid;grid-template-rows:0fr;transition:grid-template-rows .65s ${EASE.out}}
  .drawer.open{grid-template-rows:1fr}
  .drawer>div{overflow:hidden}

  .chip{font-family:${FONT.mono};font-size:.7rem;text-transform:uppercase;letter-spacing:.05em;padding:.5rem .85rem;border-radius:999px;border:1px solid ${T.line2};color:${T.body};background:${T.surface};transition:background-color .3s ease,color .3s ease,border-color .3s ease}
  .chip:hover{border-color:${T.blue};color:${T.blue}}
  .chip.on{background:${T.blue};border-color:${T.blue};color:#fff}

  .ghost-btn{display:inline-flex;align-items:center;gap:.6rem;font-weight:500;padding:.85rem 1.3rem;border-radius:999px;border:1px solid ${T.ice};color:${T.navy};background:linear-gradient(180deg,${T.surface},${T.tint});transition:border-color .3s ease,color .3s ease}
  .ghost-btn:hover{border-color:${T.blue};color:${T.blue}}
  .ghost-btn .arr{transition:transform .5s ${EASE.out}}
  .ghost-btn:hover .arr{transform:translate3d(3px,-3px,0)}

  .mark{position:fixed;left:clamp(1rem,3vw,2.2rem);top:clamp(.5rem,1.6vh,1rem);padding:.45rem .2rem .45rem 0;z-index:1002;font-family:${FONT.name};font-weight:360;font-size:1.5rem;text-transform:uppercase;letter-spacing:.06em;line-height:1;color:${T.ink};opacity:.9;transition:opacity .3s ease,color .3s ease}
  .mark span{color:${T.blue};margin-left:.18em}

  .chrome{position:fixed;right:clamp(1rem,3vw,2.2rem);top:clamp(.75rem,1.9vh,1.2rem);z-index:1260;display:flex;align-items:center;gap:.5rem}
  .chip-btn{display:inline-flex;align-items:center;gap:.45rem;height:36px;padding:0 .95rem;border-radius:999px;border:1px solid ${T.line2};background:${T.surface};color:${T.ink};font-size:.82rem;font-weight:500;box-shadow:${SHADOW.card};transition:border-color .3s ease,color .3s ease,transform .3s ${EASE.out}}
  .chip-btn:hover{border-color:${T.blue};color:${T.blue};transform:translate3d(0,-1px,0)}
  .burger{display:grid;place-content:center;gap:5px;width:36px;height:36px;border-radius:50%;border:1px solid ${T.line2};background:${T.surface};box-shadow:${SHADOW.card};transition:border-color .3s ease}
  .burger:hover{border-color:${T.blue}}
  .burger i{display:block;width:15px;height:1.5px;background:${T.ink};border-radius:2px;transition:transform .45s ${EASE.out},background-color .3s ease}
  .burger.x i:first-child{transform:translate3d(0,3.2px,0) rotate(45deg)}
  .burger.x i:last-child{transform:translate3d(0,-3.2px,0) rotate(-45deg)}

  .menu{position:fixed;inset:0;z-index:1250;background:rgba(5,8,15,.96);display:flex;flex-direction:column;opacity:0;visibility:hidden;pointer-events:none;transform:translate3d(0,18px,0);transition:opacity .28s ${EASE.out},transform .32s ${EASE.out},visibility 0s linear .32s;overflow:auto}
  .menu.open{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition:opacity .28s ${EASE.out},transform .32s ${EASE.out},visibility 0s}
  .menu>.wrap{margin-block:auto;padding-top:5rem}
  .menu-link{display:flex;align-items:baseline;gap:1.1rem;padding:.45rem 0;opacity:0;transform:translate3d(0,14px,0);transition:opacity .3s ${EASE.out},transform .36s ${EASE.out},color .25s ease}
  .menu-link .disp{line-height:1.02}
  .menu.open .menu-link{opacity:1;transform:none}
  .menu-link:hover{color:#38bdf8}

  @media (prefers-reduced-motion: reduce){
    html{scroll-behavior:auto}
    .menu,.menu-link{transition:none!important}
  }
`;

/* ─── SMALL PIECES ────────────────────────────────────────── */

function Arrow({ size = 16, up = false }) {
  return (
    <svg className="arr" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {up
        ? <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/** "*italic*" segments and a leading "→" hook, for display lines. */
function DispText({ text }) {
  const hook = text.startsWith("→");
  const body = hook ? text.slice(1) : text;
  const parts = body.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {hook && <span className="hook" aria-hidden="true" />}
      {parts.map((p, i) => (p.startsWith("*") ? <em key={i}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>))}
    </>
  );
}

/** Display heading whose lines rise from behind their own baseline. */
function Lines({ lines, motion, style, as: Tag = "h2", stagger = 0.09, delay = 0 }) {
  const ref = useReveal({ enabled: motion });
  return (
    <Tag ref={ref} className="disp sw" style={style}>
      {lines.map((ln, i) => (
        <span key={i} className="sw-m" style={{ display: "block" }}>
          <span className="sw-w" style={{ "--d": `${delay + i * stagger}s` }}><DispText text={ln} /></span>
        </span>
      ))}
    </Tag>
  );
}

/* ─── DOCK + MENU ─────────────────────────────────────────── */
function TopBar({ open, setOpen, go }) {
  const mark = useRef(null);

  return (
    <>
      <button ref={mark} className="mark" onClick={() => go("top")} aria-label="Back to top">
        Surya<span>J</span>
      </button>
      <nav className="chrome" aria-label="Primary">
        <a className="chip-btn" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          Résumé <Arrow up size={12} />
        </a>
        <button className={`burger${open ? " x" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          <i /><i />
        </button>
      </nav>
    </>
  );
}

function Menu({ open, go, mobile }) {
  return (
    <div className={`menu${open ? " open" : ""}`} aria-hidden={!open}>
      <div className="wrap" style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1.6fr 1fr", gap: "3rem", alignItems: "end", paddingBottom: "6rem" }}>
        <div>
          {MENU.map(([label, id], i) => (
            <button key={id} className="menu-link" onClick={() => go(id)} tabIndex={open ? 0 : -1} style={{ transitionDelay: open ? `${0.05 + i * 0.02}s` : "0s" }}>
              <span className="mono" style={{ fontSize: ".72rem", color: "#38bdf8" }}>{String(i + 1).padStart(2, "0")}</span>
              <span className="disp" style={{ fontSize: mobile ? "2.5rem" : "clamp(2.8rem,5.4vw,4.8rem)" }}>{label}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gap: "1.2rem" }}>
          <span className="pill" style={{ justifySelf: "start" }}>Get in touch</span>
          {CONTACT_LINKS.map((c) => (
            <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderTop: `1px solid ${T.line2}`, paddingTop: ".8rem" }}>
              <span className="cap">{c.label}</span>
              <span style={{ color: T.ink }}>{c.value}</span>
            </a>
          ))}
          <a className="ghost-btn" href={RESUME_URL} download="Surya_J_Resume.pdf" tabIndex={open ? 0 : -1} style={{ justifySelf: "start", marginTop: ".6rem" }}>Download résumé <Arrow up size={14} /></a>
        </div>
      </div>
    </div>
  );
}

/* ─── WHAT I DO ───────────────────────────────────────────────
   A 2-column grid of frosted capability cards so every service reads cleanly
   at a glance; the card nearest the viewport center gets an electric-blue highlight. */
function Services({ mobile, motion }) {
  const rows = useRef([]);
  const last = useRef(-1);

  const ref = useRef(null);
  useEffect(() => {
    const list = ref.current;
    if (!list || !motion) return undefined;
    const body = list.closest(".panel-body");
    const source = body || window;
    let raf = 0;
    const step = () => {
      raf = 0;
      const box = body ? body.getBoundingClientRect() : { top: 0, height: window.innerHeight };
      const mid = box.top + box.height * 0.45;
      let active = 0, best = Infinity;
      rows.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < best) { best = d; active = i; }
      });
      if (active === last.current) return;
      last.current = active;
      rows.current.forEach((el, i) => {
        if (!el) return;
        const d = i === active ? "0" : "1";
        if (el.dataset.d !== d) el.dataset.d = d;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(step); };
    source.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    step();
    return () => {
      source.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [motion]);

  return (
    <section id="services" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <Reveal dir="up" enabled={motion} style={{ marginBottom: "1.1rem" }}><span className="pill">What I do</span></Reveal>
          <Lines lines={["Software,", "→*end to end*"]} motion={motion} style={{ fontSize: mobile ? "2.8rem" : "clamp(2.8rem,4.4vw,4rem)", marginBottom: "1.2rem" }} />
          <Reveal dir="up" delay={0.15} enabled={motion}>
            <p className="sec-lead">
              <span className="hook hook-row" aria-hidden="true" />
              From the Android app in someone's pocket to the service tracking a fleet in real time. Designed, built and shipped.
            </p>
          </Reveal>
        </div>

        <div className="sec-body">
          <div ref={ref} className="svc-grid">
            {SERVICES.map(([name, stack, spec], i) => (
              <div key={name} ref={(el) => { rows.current[i] = el; }} className="svc-card" tabIndex={0} data-d={i === 0 ? "0" : "1"}>
                <div className="svc-top">
                  <span className="svc-i mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="svc-s mono">{stack}</span>
                </div>
                <h3 className="svc-n">{name}</h3>
                <p className="svc-x">{spec}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── EXPERIENCE ──────────────────────────────────────────── */
function Experience({ mobile, motion }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="experience" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <Reveal dir="up" enabled={motion} style={{ marginBottom: "1.1rem" }}><span className="pill">Experience</span></Reveal>
          <Lines lines={["Where *I've*", "→worked"]} motion={motion} style={{ fontSize: mobile ? "2.8rem" : "clamp(2.8rem,4.4vw,4rem)", marginBottom: "1.2rem" }} />
          <Decode text="Production engineering across internal tooling, real-estate ERPs, Android/iOS field clients, and Go microservices." enabled={motion} className="mono sec-sub" />
        </div>
        <div className="sec-body">
          <div className="xp-list">
            {EXPERIENCE.map((job, i) => {
              const isOpen = open === i;
              const badge = job.current ? (job.contract ? "Contract" : "Current") : job.period;
              return (
                <Reveal key={job.company} dir="up" delay={i * 0.06} enabled={motion} className={`xp-card${isOpen ? " open" : ""}`}>
                  <button className="xp-btn" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                    <div className="xp-head">
                      <span className={`xp-badge mono${job.current ? " live" : ""}`}>{badge}</span>
                      <span className="xp-sector mono">{job.sector}</span>
                      <span className="xp-plus mono" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                    </div>
                    <div className="xp-title">{job.company}</div>
                    <div className="xp-role">{job.role}</div>
                    {!isOpen && <p className="xp-summary">{job.summary}</p>}
                  </button>
                  <div className={`drawer${isOpen ? " open" : ""}`}>
                    <div>
                      <div className="xp-body">
                        <p className="xp-about">{job.about}</p>
                        <ol className="xp-points">
                          {job.highlights.map((h, k) => (
                            <li key={k} className="xp-point">
                              <span className="mono xp-num">{String(k + 1).padStart(2, "0")}</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="xp-tags">
                          {job.stack.map((s) => <span key={s} className="tag-pill">{s}</span>)}
                        </div>
                        {job.site && (
                          <a className="pd-link" href={job.site} target="_blank" rel="noopener noreferrer" style={{ marginTop: "1rem" }}>
                            Visit {new URL(job.site).hostname.replace(/^www\./, "")} <span aria-hidden="true">&#8599;</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── PROJECT DETAIL ─────────────────────────────────────────
   Expands across the full grid width inside its own card so schematics,
   metadata, and narrative copy have comfortable room to breathe. */
const LINK_LABEL = { GitHub: "View source repo", "Play Store": "Open on Play Store" };

function ProjectDetail({ p }) {
  const orgs = p.org ? [p.org, ...new Set((p.variants || []).map((v) => v.org).filter((o) => o !== p.org))] : [];
  const rows = [
    ["01", "The problem", p.context || p.problem],
    ["02", "Engineering decision", p.highlight],
    ["03", "Architecture & outcome", p.power],
  ];
  if (p.org && ORGS[p.org]) rows.push(["04", "Client", ORGS[p.org].blurb]);
  if (p.variants) rows.push([String(rows.length + 1).padStart(2, "0"), "Also deployed as", p.variants]);

  return (
    <div className="pd-x">
      <div className="pd-head">
        <p className="pd-sub">{p.tag}</p>
        <div className="pd-preview" aria-hidden="true"><Mockup kind={p.mock} width="100%" draw /></div>
        <dl className="pd-meta">
          {[
            ["Client", orgs.length ? orgs.join(" & ") : "Personal project"],
            ["Type", p.cat],
            ["Stack", p.stack.join(", ")],
            ["Source", p.repo ? p.repoLabel : "Private"],
          ].map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        {p.repo && (
          <a className="pd-link" href={p.repo} target="_blank" rel="noopener noreferrer">
            {LINK_LABEL[p.repoLabel] || p.repoLabel} <span aria-hidden="true">&#8599;</span>
          </a>
        )}
      </div>
      <div className="pd-body">
        {rows.map(([n, k, v]) => (
          <div key={n} className="pd-row">
            <div className="pd-label">{n} &middot; {k}</div>
            {Array.isArray(v)
              ? <div>{v.map((x) => <p key={x.name} className="pd-variant"><strong>{x.name}.</strong> {x.note}</p>)}</div>
              : <p>{v}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── PROJECTS ────────────────────────────────────────────── */
function Projects({ mobile, motion }) {
  const [filter, setFilter] = useState("Featured");
  const [open, setOpen] = useState(null);
  const [last, setLast] = useState(null);
  const filters = useMemo(() => ["Featured", ...PROJECT_FILTERS], []);

  const toggle = (id) => {
    setOpen((o) => {
      const next = o === id ? null : id;
      const p = PROJECTS.find((x) => x.id === next);
      window.dispatchEvent(new CustomEvent("drill:shot", { detail: p ? PROJECTS.indexOf(p) : null }));
      return next;
    });
    setLast(id);
  };

  useEffect(() => () => window.dispatchEvent(new CustomEvent("drill:shot", { detail: null })), []);
  // Hand the car camera back to the scroll tour when the open card scrolls out of
  // view, without collapsing the drawer mid-scroll (which would shift section offsets).
  useEffect(() => {
    if (open === null) return undefined;
    const row = document.getElementById(`pd-${open}`)?.parentElement;
    if (!row || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) window.dispatchEvent(new CustomEvent("drill:shot", { detail: null }));
    });
    io.observe(row);
    return () => io.disconnect();
  }, [open]);

  useEffect(() => {
    setOpen(null);
    window.dispatchEvent(new CustomEvent("drill:shot", { detail: null }));
  }, [filter]);

  const list = useMemo(() => {
    if (filter === "Featured") return PROJECTS.filter((p) => FEATURED_IDS.has(p.id));
    if (filter === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.cat === filter);
  }, [filter]);

  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <div className="disp" style={{ fontSize: mobile ? "2.9rem" : "clamp(3rem,4.8vw,4.4rem)", marginBottom: "1.2rem" }}>
            <Lines lines={["Some"]} motion={motion} as="div" />
            <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "baseline", gap: ".35em", flexWrap: "wrap" }}>
              <Lines lines={["→projects"]} motion={motion} as="div" delay={0.1} />
              <Lines lines={["*of my own*"]} motion={motion} as="div" delay={0.2} />
            </div>
          </div>
          <Decode text={`Flagship builds and ${PROJECTS.length} shipped systems across Android, Go services, Next.js ERPs, and AI. Open any card for the engineering breakdown.`} enabled={motion} className="mono sec-sub" style={{ marginBottom: "1.6rem" }} />

          <Reveal dir="up" enabled={motion} className="filter-bar">
            {filters.map((f) => {
              const n = f === "Featured"
                ? FEATURED_IDS.size
                : f === "All"
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.cat === f).length;
              return <button key={f} className={`chip${f === filter ? " on" : ""}`} onClick={() => setFilter(f)}>{f} · {n}</button>;
            })}
          </Reveal>
        </div>

        <div className="sec-body">
          <div className="pgrid">
            {list.map((p, i) => {
              const isOpen = open === p.id;
              return (
                <Reveal key={p.id} dir="up" delay={(i % 2) * 0.06} enabled={motion} className={`pcard-wrap${isOpen ? " open" : ""}`}>
                  <button className="pcard" onClick={() => toggle(p.id)} aria-expanded={isOpen} aria-controls={`pd-${p.id}`}>
                    <div className="pcard-art" aria-hidden="true">
                      <Mockup kind={p.mock} width="100%" draw />
                    </div>
                    <div className="pcard-meta">
                      <span className="pcard-idx mono">{String(PROJECTS.indexOf(p) + 1).padStart(2, "0")}</span>
                      <span className="pcard-cat mono">{p.cat}</span>
                      <span className="pcard-open mono" aria-hidden="true">{isOpen ? "×" : "+"}</span>
                    </div>
                    <div className="pcard-name">{p.name}</div>
                    <p className="pcard-tag">{p.tag}</p>
                    <div className="mono pcard-for">
                      {p.org ? `For ${p.org}` : "Personal project"}
                      {p.variants && [...new Set(p.variants.map((v) => v.org))].map((o) => (
                        <span key={o}> + {o}</span>
                      ))}
                    </div>
                    <div className="pcard-stack">
                      {p.stack.slice(0, 3).map((s) => <span key={s} className="tag-pill">{s}</span>)}
                    </div>
                  </button>
                  <div id={`pd-${p.id}`} className={`drawer pexp${isOpen ? " open" : ""}`} role="region" aria-label={`${p.name} details`}>
                    <div>{(isOpen || last === p.id) && <ProjectDetail p={p} />}</div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── BACKGROUND — education, stack, principles ───────────── */
function Background({ mobile, motion }) {
  const { groups, total } = useMemo(() => {
    const by = new Map();
    let count = 0;
    for (const s of SKILL_BARS) {
      if (!STACK_CATS.has(s.cat)) continue;
      if (!by.has(s.cat)) by.set(s.cat, []);
      by.get(s.cat).push(s);
      count += 1;
    }
    return { groups: [...by.entries()], total: count };
  }, []);

  return (
    <section id="background" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <Lines lines={["Education *&*", "→the stack"]} motion={motion} style={{ fontSize: mobile ? "2.8rem" : "clamp(2.8rem,4.4vw,4rem)", marginBottom: "1.2rem" }} />
          <Decode text="Where I studied, what I build with, and the engineering principles behind the code." enabled={motion} className="mono sec-sub" />
        </div>

        <div className="sec-body">
          {/* education */}
          {EDUCATION.map((e) => (
            <Reveal key={e.degree} dir="up" enabled={motion} className="edu-card">
              <div className="edu-top">
                <div>
                  <h3 className="edu-deg">{e.degree}</h3>
                  <p className="edu-school">
                    {e.site
                      ? <a className="pd-link" href={e.site} target="_blank" rel="noopener noreferrer" style={{ fontSize: "inherit" }}>{e.school} <span aria-hidden="true">&#8599;</span></a>
                      : e.school} · {e.place}
                  </p>
                </div>
                <div className="edu-badges">
                  <span className="pill pill-soft">{e.when}</span>
                  <span className="pill">{e.score}</span>
                </div>
              </div>
              <p className="edu-note">{e.note}</p>
            </Reveal>
          ))}

          {/* technical stack grouped into frosted capability cards */}
          <Reveal dir="up" enabled={motion} className="subhead">
            <span>STACK</span>
            <span className="mono subcount">[{String(total).padStart(2, "0")}]</span>
          </Reveal>
          <div className="stack-grid">
            {groups.map(([cat, list], gi) => (
              <Reveal key={cat} dir="up" delay={(gi % 3) * 0.05} enabled={motion} className="stack-card">
                <p className="cap stack-cat">{cat}</p>
                <div className="stack-pills">
                  {list.map((s) => (
                    <span key={s.name} className="tag-pill">{s.name}</span>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>

          {/* principles and what's next as paired cards */}
          <div className="mindset-grid">
            <Reveal dir="up" enabled={motion} className="mindset-card">
              <div className="subhead" style={{ marginBottom: "1rem" }}>
                <span>PRINCIPLES</span>
                <span className="mono subcount">[{String(PHILOSOPHY.length).padStart(2, "0")}]</span>
              </div>
              <div className="mindset-items">
                {PHILOSOPHY.map((p) => (
                  <div key={p.n} className="mindset-item">
                    <span className="mono mindset-n">{p.n}</span>
                    <div>
                      <p className="mindset-t">{p.t}</p>
                      <p className="mindset-b">{p.b}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal dir="up" delay={0.08} enabled={motion} className="mindset-card">
              <div className="subhead" style={{ marginBottom: "1rem" }}>
                <span>WHAT&rsquo;S NEXT</span>
                <span className="mono subcount">[{String(GOALS.length).padStart(2, "0")}]</span>
              </div>
              <div className="mindset-items">
                {GOALS.map((g) => (
                  <div key={g.n} className="mindset-item">
                    <span className="mono mindset-n">{g.n}</span>
                    <div>
                      <p className="mindset-t">{g.t}</p>
                      <p className="mindset-b">{g.b}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal dir="up" enabled={motion} className="interests-box">
            <p className="cap" style={{ marginBottom: ".75rem" }}>Interests</p>
            <div className="xp-tags">
              {INTERESTS.map((t) => <span key={t} className="tag-pill">{t}</span>)}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─── CREDENTIALS — visual certs & achievement cards ─────── */
function Credentials({ mobile, motion }) {
  const [open, setOpen] = useState(-1);
  return (
    <section id="credentials" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <Lines lines={["Credentials *&*", "recognition"]} motion={motion} style={{ fontSize: mobile ? "2.8rem" : "clamp(2.8rem,4.4vw,4rem)", marginBottom: "1.2rem" }} />
          <Decode text="Certified, published and presented: industry certifications, a conference paper and national hackathons." enabled={motion} className="mono sec-sub" style={{ marginBottom: "1.4rem" }} />
          <Reveal dir="up" enabled={motion}><span className="pill">Total: {CERTS.length + ACHIEVEMENTS.length}</span></Reveal>
        </div>

        <div className="sec-body">
          <Reveal dir="up" enabled={motion} className="subhead">
            <span>CERTIFICATIONS</span>
            <span className="mono subcount">[{String(CERTS.length).padStart(2, "0")}]</span>
          </Reveal>
          <div className="cert-grid">
            {CERTS.map((c, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={c.issuer} dir="up" delay={i * 0.05} enabled={motion} className={`cert-card${isOpen ? " open" : ""}`}>
                  <button className="cert-btn" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                    <div className="cert-thumb">
                      <img src={CERT_IMAGES[c.img]} alt={`${c.name} certificate`} loading="lazy" />
                    </div>
                    <div className="cert-info">
                      <div className="cert-top">
                        <span className="mono cert-issuer">{c.issuer}</span>
                        <span className="mono cert-date">{c.date}</span>
                      </div>
                      <div className="cert-name">{c.name}</div>
                      <div className="cert-full">{c.full}</div>
                      {(c.valid || c.id) && (
                        <div className="xp-tags" style={{ marginTop: ".55rem" }}>
                          {c.valid && <span className="tag-pill">{c.valid}</span>}
                          {c.id && <span className="tag-pill">ID {c.id}</span>}
                        </div>
                      )}
                      <span className="cert-hint mono">{isOpen ? "Click to shrink ×" : "Inspect certificate ↗"}</span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <Reveal dir="up" enabled={motion} className="subhead" style={{ marginTop: "2.4rem" }}>
            <span>RECOGNITION</span>
            <span className="mono subcount">[{String(ACHIEVEMENTS.length).padStart(2, "0")}]</span>
          </Reveal>
          <div className="ach-grid">
            {ACHIEVEMENTS.map((a, i) => (
              <Reveal key={a.title} dir="up" delay={i * 0.04} enabled={motion} className="ach-card">
                <span className="mono ach-idx">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="ach-title">{a.title}</h3>
                <p className="ach-detail">{a.detail}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── CONTACT ─────────────────────────────────────────────── */
function Contact({ mobile, motion }) {
  const email = CONTACT_LINKS.find((c) => c.label === "Email");
  return (
    <section id="contact" className="sec" style={{ paddingBottom: "2.5rem" }}>
      <div className="wrap">
        <div className="sec-head">
          <Reveal dir="up" enabled={motion} style={{ marginBottom: "1.1rem" }}><span className="pill">Contact</span></Reveal>
          <Lines lines={["*Let's*", "build", "→something"]} motion={motion} style={{ fontSize: mobile ? "3.2rem" : "clamp(3.2rem,5vw,4.8rem)", marginBottom: "1.4rem" }} />
        </div>

        <div className="sec-body">
          <div className="contact-card">
            {email && (
              <Reveal dir="up" delay={0.1} enabled={motion}>
                <Magnetic enabled={motion && !mobile} strength={0.12}>
                  <a href={email.href} className="contact-mail">{email.value}</a>
                </Magnetic>
              </Reveal>
            )}

            <Reveal dir="up" delay={0.2} enabled={motion} style={{ display: "flex", flexWrap: "wrap", gap: ".7rem", marginTop: "2rem" }}>
              {CONTACT_LINKS.filter((c) => c.label !== "Email").map((c) => (
                <a key={c.label} className="ghost-btn" href={c.href} target="_blank" rel="noopener noreferrer">{c.label} <Arrow up size={14} /></a>
              ))}
              <a className="ghost-btn ghost-primary" href={RESUME_URL} download="Surya_J_Resume.pdf">Download résumé <Arrow up size={14} /></a>
            </Reveal>

            <div className="contact-foot">
              <span className="cap">© 2026 Surya J</span>
              <span className="cap">Chennai, India</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── THE GARAGE SHELL ────────────────────────────────────────
   The dossier is permanently open: scrolling drives the M5 CS camera tour
   while every section reads in dark frosted cards over the garage. */
function Panel({ mobile, motion, progressRef, shown }) {
  const body = useRef(null);
  const rail = useRef(null);

  useEffect(() => {
    const el = body.current;
    if (!el) return undefined;
    let raf = 0;
    let queued = false;
    const root = document.documentElement;
    let runway = el.clientHeight;
    const measure = () => {
      runway = el.clientHeight;
      el.style.setProperty("--runway", `${runway}px`);
    };
    measure();

    let kNow = 0, kWant = 0, kRaf = 0, kLast = 0;
    const glide = (t) => {
      const dt = kLast ? Math.min(0.05, (t - kLast) / 1000) : 0.016;
      kLast = t;
      kNow += (kWant - kNow) * Math.min(1, dt * 9);
      if (Math.abs(kWant - kNow) < 0.0008) kNow = kWant;
      root.style.setProperty("--k", kNow.toFixed(4));
      if (kNow > 0.5) root.classList.add("lifted");
      else if (kNow < 0.4) root.classList.remove("lifted");
      kRaf = kNow === kWant ? 0 : requestAnimationFrame(glide);
      if (!kRaf) kLast = 0;
    };

    const draw = () => {
      queued = false;
      const run = el.scrollHeight - el.clientHeight - runway;
      const at = run > 4 ? Math.min(1, Math.max(0, (el.scrollTop - runway) / run)) : 0;
      if (progressRef) progressRef.current = at;
      document.documentElement.classList.toggle("scrolled", el.scrollTop > runway * 0.5);
      kWant = Math.min(1, Math.max(0, el.scrollTop / (runway * 0.85)));
      if (!kRaf) kRaf = requestAnimationFrame(glide);
      if (rail.current) rail.current.style.transform = `scaleY(${Math.max(0.06, at).toFixed(3)})`;
    };
    window.addEventListener("resize", measure, { passive: true });
    const onScroll = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(draw);
    };

    const onWheel = (ev) => {
      if (!shown) { ev.preventDefault(); return; }
      if (ev.target.closest && ev.target.closest(".panel")) return;
      if (ev.ctrlKey) return;
      el.scrollTop += ev.deltaY;
      ev.preventDefault();
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    let lastY = null;
    const onTouchStart = (ev) => {
      lastY = ev.target.closest && ev.target.closest(".panel") ? null : ev.touches[0].clientY;
    };
    const onTouchMove = (ev) => {
      if (lastY === null || !shown || ev.touches.length > 1) return;
      const y = ev.touches[0].clientY;
      el.scrollTop += lastY - y;
      lastY = y;
      ev.preventDefault();
    };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    el.scrollTop = 0;
    draw();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(kRaf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      cancelAnimationFrame(raf);
    };
  }, [progressRef, shown]);

  useEffect(() => {
    const el = body.current;
    if (!el || !motion || typeof IntersectionObserver === "undefined") return undefined;
    const targets = el.querySelectorAll(".sec .wrap > *, .svc-card, .xp-card, .edu-card, .stack-card, .mindset-card, .cert-card, .ach-card, .dossier-plate");
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.style.setProperty("--rd", `${Math.min(n, 6) * 55}ms`);
        e.target.classList.add("dz-seen");
        io.unobserve(e.target);
        n += 1;
      }
    }, { root: el, rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    targets.forEach((t) => { t.classList.add("dz-rv"); io.observe(t); });
    const sweep = () => {
      const top = el.getBoundingClientRect().top, bottom = top + el.clientHeight;
      el.querySelectorAll(".dz-rv:not(.dz-seen)").forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.bottom > top && r.top < bottom) { t.classList.add("dz-seen"); io.unobserve(t); }
      });
    };
    let lastSweep = 0;
    const onScroll = () => {
      const now = performance.now();
      if (now - lastSweep > 400) { lastSweep = now; setTimeout(sweep, 450); }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); el.removeEventListener("scroll", onScroll); };
  }, [motion]);

  return (
    <>
    <div className="frost" aria-hidden="true" />
    <aside className={`panel${shown ? " open" : ""}`} aria-label="Portfolio">
      <span className="panel-rail" aria-hidden="true"><i ref={rail} /></span>
      <div className="panel-body" ref={body}>
        <div className="runway" aria-hidden="true" />
        <header id="overview" className="dossier dossier-plate">
          <div className="plate-top mono">
            <span className="dossier-m" aria-hidden="true"><i /><i /><i /></span>
            Chassis // SJ-F90-DEV
          </div>
          <h1 className="dossier-name sr-only">Surya J, software developer</h1>
          <p className="plate-say"><b>Precision software.</b><em>M-Power architecture.</em></p>
          <dl className="plate-grid">
            <div><dt>Discipline</dt><dd>Android · Web · Backend</dd></div>
            <div><dt>Obsession</dt><dd>Hardcore automotive tuning</dd></div>
            <div><dt>Philosophy</dt><dd>Zero-jank, low-latency</dd></div>
            <div><dt>Status</dt><dd><i className="plate-live" aria-hidden="true" /> Active, shipping ({PROJECTS.length} builds)</dd></div>
          </dl>
          <p className="plate-note">
            Software developer by profession, <em className="carlove">hardcore car enthusiast</em> by obsession.
          </p>
          <p className="dossier-hint mono">Scroll, and the car follows</p>
        </header>
        <Services mobile={mobile} motion={motion} />
        <Experience mobile={mobile} motion={motion} />
        <Background mobile={mobile} motion={motion} />
        <Projects mobile={mobile} motion={motion} />
        <Credentials mobile={mobile} motion={motion} />
        <Contact mobile={mobile} motion={motion} />
      </div>
    </aside>
    </>
  );
}

/* The name. One element, two places: big in the opening titles, small in
   the top-left corner once the dossier is up, and it travels between them
   rather than fading out in one spot and in at another. The corner mark and
   the title name stay in the layout, invisible, purely to say where those
   two places are on this screen. */
function HeroName() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const from = document.querySelector(".introhud-name");
      const to = document.querySelector(".mark");
      if (!from || !to) return;
      const hud = from.offsetParent;
      const b = to.getBoundingClientRect();
      // measured from layout, not from the screen: the titles are often
      // mid-move (rising in, or riding up with the dossier) when this runs
      let ax = from.getBoundingClientRect().left;
      let ay = from.getBoundingClientRect().top;
      if (hud) {
        const h = hud.getBoundingClientRect();
        const t = new DOMMatrix(getComputedStyle(hud).transform);
        ax = h.left - t.m41 + from.offsetLeft;
        ay = h.top - t.m42 + from.offsetTop;
      }
      const big = parseFloat(getComputedStyle(from).fontSize) || 1;
      const small = parseFloat(getComputedStyle(el).fontSize) || 1;
      const scale = big / small;
      const pad = parseFloat(getComputedStyle(el).paddingTop) || 0;
      el.style.setProperty("--ax", `${ax}px`);
      el.style.setProperty("--ay", `${ay - pad * scale}px`);
      el.style.setProperty("--as", scale.toFixed(4));
      el.style.setProperty("--bx", `${b.left}px`);
      el.style.setProperty("--by", `${b.top}px`);
      el.classList.add("ready");
    };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    const again = setTimeout(measure, 1600);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      clearTimeout(again);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // in the corner it is a way home: back to the top of the dossier
  const home = () => {
    scrollPanelTo(document.querySelector(".panel-body"), 0);
  };

  return (
    <button ref={ref} className="heroname" onClick={home} aria-label="Surya J, back to the top">
      SURYA <span>J</span>
    </button>
  );
}

/* Who I am, decoded like an ECU booting. When the car's engine starts,
   every character of the line cycles through hex and terminal glyphs for a
   moment, then they lock left to right, each one flashing cyan as it lands,
   timed so the last one locks as the headlights first flash. A cursor rides
   the leading edge and pulses once the line is set. After a hold the role
   decodes to the next one. Every character sits in a cell sized by its
   final glyph, so the scramble never changes the line's width. */
const ROLES = ["Software developer", "Prompt engineer", "Car lover", "Gamer"];
const ROLE_PRE = "I’m a ";
const GLYPHS = "0123456789ABCDEF#_/\[]<>x";

function RoleDecoder() {
  const [i, setI] = useState(0);
  const line = useRef(null);
  const caret = useRef(null);
  const booted = useRef(false);
  const text = ROLE_PRE + ROLES[i];

  useEffect(() => {
    const el = line.current;
    const cells = [...el.querySelectorAll(".dc")];
    const glyph = cells.map((c) => c.querySelector(".dc-g"));
    const n = cells.length;
    const from = booted.current ? ROLE_PRE.length : 0;   // the prefix stays locked after the first run
    const hold = booted.current ? 2600 : 3400;
    let locked = from - 1, start = 0, B = 0, step = 0, raf = 0, timer = 0, lastScramble = 0, done = false;

    const caretTo = (k) => {
      const c = cells[Math.max(0, k)];
      const x = k < 0 ? c.offsetLeft : c.offsetLeft + c.offsetWidth;
      caret.current.style.transform = `translate3d(${x}px,0,0)`;
    };
    const finish = () => {
      done = true;
      caret.current.classList.add("idle");
      timer = setTimeout(() => { booted.current = true; setI((v) => (v + 1) % ROLES.length); }, hold);
    };
    const frame = (now) => {
      const t = now - start;
      if (now - lastScramble > 55) {
        lastScramble = now;
        for (let k = locked + 1; k < n; k += 1) {
          if (text[k] !== " ") glyph[k].textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
      }
      let moved = false;
      while (locked + 1 < n && t >= B + (locked + 1 - from) * step) {
        locked += 1;
        glyph[locked].textContent = "";
        cells[locked].classList.add("on");
        moved = true;
      }
      if (moved) caretTo(locked);
      if (locked === n - 1) { finish(); return; }
      raf = requestAnimationFrame(frame);
    };
    const begin = (burst, total) => {
      if (start) return;
      start = performance.now();
      B = burst;
      step = Math.max(18, (total - burst) / Math.max(1, n - from - 1));
      caret.current.classList.remove("idle");
      raf = requestAnimationFrame(frame);
    };
    // the headlights are on: whatever is left locks within a beat
    const onLights = () => {
      if (!start || done) return;
      const t = performance.now() - start;
      step = 160 / Math.max(1, n - 1 - locked);
      B = t - (locked + 1 - from) * step;
    };

    caretTo(from - 1);
    caret.current.classList.add("idle");          // a terminal waiting for the engine
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cells.forEach((c) => c.classList.add("on"));
      caretTo(n - 1);
      finish();
      return () => clearTimeout(timer);
    }
    let wait = 0;
    const onIgnition = (e) => begin(600, (e.detail && e.detail.lightsIn) || 2900);
    // no car (no WebGL, or it failed to load): decode on its own, counted
    // from when the loading screen hands over
    const fallback = () => { wait = setTimeout(() => begin(600, 600 + (n - from) * 70), 6000); };
    if (booted.current) begin(280, 280 + (n - from) * 42);
    else {
      window.addEventListener("car:ignition", onIgnition);
      window.addEventListener("car:lights", onLights);
      if (document.documentElement.classList.contains("booting")) window.addEventListener("boot:done", fallback, { once: true });
      else fallback();
    }
    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(wait);
      window.removeEventListener("car:ignition", onIgnition);
      window.removeEventListener("car:lights", onLights);
      window.removeEventListener("boot:done", fallback);
    };
  }, [i, text]);

  return (
    <p className="introhud-role">
      <span className="sr-only">{ROLES.join(", ")}</span>
      <span ref={line} className="dc-line" aria-hidden="true">
        {[...text].map((ch, k) => (
          <span key={`${i}-${k}`} className={`dc${k < ROLE_PRE.length ? " pre" : ""}${booted.current && k < ROLE_PRE.length ? " on still" : ""}`}>
            <span className="dc-f">{ch === " " ? " " : ch}</span>
            <span className="dc-g" />
          </span>
        ))}
        <span ref={caret} className="dc-caret" />
      </span>
    </p>
  );
}

/* The opening titles. Not a splash card over the canvas — a HUD in the
   corner, so the push-in plays in full behind it from the first frame. */
function IntroHud() {
  return (
    <div className="introhud">
      <span className="introhud-m"><i /><i /><i /></span>
      <h1 className="introhud-name">SURYA J</h1>
      <RoleDecoder />
      <p className="introhud-bio">
        I design and build Android apps, web platforms and AI tools that businesses run on
        every day. Away from the keyboard I&rsquo;m a <em className="carlove">hardcore car enthusiast</em> and
        a gamer, and I bring the same obsession with response and feel to everything I ship.
      </p>
      <div className="introhud-cue mono" aria-hidden="true">
        <span className="cue-line" />
        Scroll to explore · Click car to jump
      </div>
    </div>
  );
}

const GARAGE_CSS = `
  :root, .panel, .menu{
    --bg:#05080f;--surface:rgba(9,16,31,.78);--paper:#0b1222;--tint:rgba(56,189,248,.12);--wash:#141e36;
    --line:rgba(255,255,255,.09);--line2:rgba(255,255,255,.16);--line3:rgba(255,255,255,.26);
    --ink:#eef3ff;--text:#dde5f7;--body:#b8c4db;--muted:#94a3b8;--faint:#7a8aa6;
    --blue:#38bdf8;--blueDeep:#1d7fd6;--navy:#9db8ff;--sky:#7dd3fc;--ice:rgba(56,189,248,.38);
    --panel:#0e172c;--panel2:#09101f;--ink-rgb:214 230 255;--blue-rgb:56 189 248;--bg-rgb:5 8 15;
  }

  .panel{position:fixed;top:0;bottom:0;left:50%;z-index:1050;
    --dock:min(1680px,calc(100vw - 2 * clamp(1rem,3vw,2.2rem)));width:var(--dock);margin-left:calc(var(--dock) / -2);
    border:0;border-radius:0;box-shadow:none;background:transparent;
    display:flex;flex-direction:column;isolation:isolate;pointer-events:auto;
    font-variant-numeric:tabular-nums}
  .panel:not(.open){visibility:hidden;pointer-events:none}
  .panel .runway{height:var(--runway,100vh);flex:none}

  :root{--wl:clamp(240px,24vw,330px)}
  .frost{position:fixed;inset:0;z-index:1040;pointer-events:none;opacity:var(--k,0);
    -webkit-backdrop-filter:blur(9px) saturate(1.08);backdrop-filter:blur(9px) saturate(1.08);
    background:linear-gradient(90deg,rgba(5,8,15,.54) 0%,rgba(5,8,15,.58) 28%,rgba(5,8,15,.74) 56%,rgba(5,8,15,.84) 100%)}
  @media (max-width:900px){
    .frost{background:rgba(5,8,15,.72)}
    .panel{left:0;right:0;width:auto;margin-left:0}
  }

  .panel-rail{position:absolute;left:-16px;top:4.6rem;bottom:1.2rem;width:1px;border-radius:1px;
    background:rgba(255,255,255,.08);overflow:hidden;pointer-events:none;z-index:3;
    opacity:var(--k,0);transition:opacity .3s ease}
  .panel-rail i{display:block;width:100%;height:100%;transform-origin:50% 0;transform:scaleY(.06);
    background:rgba(56,189,248,.6)}

  /* ── dossier masthead ── */
  .dossier-plate{max-width:460px;margin:0 0 1.4rem;padding:1.4rem 1.6rem;border-radius:16px;
    background:rgba(9,16,31,.82);border:1px solid rgba(56,189,248,.22);
    box-shadow:0 20px 50px -28px rgba(0,0,0,.85)}
  .plate-top{display:flex;align-items:center;gap:.7rem;font:600 11px/1.2 ${FONT.sans};letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.58)}
  .dossier-m{display:flex;gap:3px;margin:0}
  .dossier-m i{display:block;width:16px;height:3px}
  .dossier-m i:nth-child(1){background:#0066B1}
  .dossier-m i:nth-child(2){background:#003399}
  .dossier-m i:nth-child(3){background:#E30613}
  .plate-say{margin:.95rem 0 1.05rem;font-size:25px;line-height:1.12}
  .plate-say b{display:block;font-family:${FONT.name};font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:#fff}
  .plate-say em{display:block;font-family:${FONT.serif};font-style:italic;font-weight:400;color:#38bdf8}
  .plate-grid{display:grid;grid-template-columns:1fr 1fr;gap:.65rem;margin:0}
  .plate-grid > div{padding:.65rem .75rem;border-radius:10px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}
  .plate-grid dt{font-size:.58rem;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.48);margin-bottom:.25rem}
  .plate-grid dd{margin:0;font-size:.82rem;line-height:1.35;color:#eef3ff}
  .plate-live{display:inline-block;width:6px;height:6px;border-radius:50%;background:#22c55e;margin-right:.35rem;vertical-align:middle;
    box-shadow:0 0 8px rgba(34,197,94,.75)}
  .plate-note{margin:.95rem 0 0;font-size:.88rem;line-height:1.6;color:#b8c4db}
  .dossier-hint{margin-top:1rem;font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;color:#7dd3fc}

  /* ── animated corner mark ── */
  .heroname{position:fixed;left:0;top:0;z-index:1201;margin:0;background:none;border:0;cursor:pointer;
    padding:.45rem .2rem .45rem 0;font-family:${FONT.name};font-weight:360;font-size:1.5rem;
    text-transform:uppercase;letter-spacing:.06em;line-height:1;color:#eef4ff;white-space:nowrap;
    text-shadow:0 2px 30px rgba(0,0,0,.7);transform-origin:0 0;pointer-events:none;opacity:0;
    transform:translate3d(calc(var(--ax,0px) + (var(--bx,0px) - var(--ax,0px)) * var(--k,0)),
      calc(var(--ay,0px) + (var(--by,0px) - var(--ay,0px)) * var(--k,0)),0)
      scale(calc(var(--as,1) + (1 - var(--as,1)) * var(--k,0)));
    transition:opacity .7s ease .25s}
  .heroname span{color:#38bdf8}
  .heroname.ready{opacity:1}
  :root.lifted .heroname{pointer-events:auto}
  .heroname:focus-visible{outline:2px solid #38bdf8;outline-offset:3px}
  .mark,.introhud-name{visibility:hidden}
  .introhud-name{animation:none}

  /* ── opening hero HUD ── */
  .introhud{position:fixed;left:clamp(1.6rem,5vw,4.5rem);bottom:clamp(2.4rem,8vh,5rem);z-index:1200;
    width:min(26rem,calc(46vw - 4rem));
    display:flex;flex-direction:column;align-items:flex-start;text-align:left;pointer-events:none;
    opacity:calc(1 - var(--k,0) * 4.5);transform:translate3d(0,calc(var(--k,0) * -90px),0)}
  .introhud-m{display:flex;gap:3px;margin-bottom:1rem;animation:introRise .9s ${EASE.out} .1s both}
  .introhud-m i{display:block;width:18px;height:3px}
  .introhud-m i:nth-child(1){background:#0066B1}
  .introhud-m i:nth-child(2){background:#003399}
  .introhud-m i:nth-child(3){background:#E30613}
  .introhud-name{font-family:${FONT.name};font-weight:340;font-size:clamp(3rem,8vw,5.6rem);line-height:1;
    letter-spacing:.06em;color:#eef4ff;text-shadow:0 2px 40px rgba(0,0,0,.8);
    animation:introRise 1.1s ${EASE.out} .25s both}
  .introhud-role{margin-top:1rem;display:flex;align-items:center;gap:.4em;white-space:nowrap;
    font:500 clamp(1.05rem,1.7vw,1.3rem)/1.2 ${FONT.sans};letter-spacing:-.005em;color:rgba(238,244,255,.72);
    text-shadow:0 1px 20px rgba(0,0,0,.8);animation:introRise 1.1s ${EASE.out} .45s both}
  .dc-line{position:relative;display:inline-block;white-space:nowrap}
  .dc{position:relative;display:inline-block}
  .dc-f{visibility:hidden;color:#fff;font-weight:600}
  .dc.pre .dc-f{font-weight:500}
  .dc.on .dc-f{visibility:visible;animation:dcLock .38s ease-out both}
  .dc.still .dc-f{animation:none}
  .dc-g{position:absolute;left:50%;top:50%;transform:translate(-50%,-52%);
    font:500 .82em/1 ${FONT.mono};color:rgba(125,211,252,.78);text-shadow:0 0 8px rgba(56,189,248,.35);pointer-events:none}
  @keyframes dcLock{
    0%{color:#e6f7ff;text-shadow:0 0 10px rgba(56,189,248,.6),-1px 0 0 rgba(255,40,90,.4),1px 0 0 rgba(0,210,255,.5)}
    100%{color:#fff;text-shadow:0 1px 20px rgba(0,0,0,.8)}}
  .dc-caret{position:absolute;left:0;top:50%;width:2px;height:1.1em;margin:-.55em 0 0 2px;border-radius:1px;background:#38bdf8;
    box-shadow:0 0 10px rgba(56,189,248,.6);transition:transform 70ms linear;will-change:transform}
  .dc-caret.idle{animation:dcPulse 1.6s ease-in-out infinite}
  @keyframes dcPulse{50%{opacity:.25;box-shadow:0 0 4px rgba(56,189,248,.3)}}
  .carlove{font-style:normal;font-weight:600;color:#f4f8ff;white-space:nowrap;padding-bottom:4px;
    background:linear-gradient(90deg,#0066B1 0 33.3%,#003399 33.3% 66.6%,#E30613 66.6% 100%) left bottom/100% 2px no-repeat}
  .introhud-bio{margin-top:1.3rem;font-size:clamp(.82rem,1.4vw,.94rem);line-height:1.7;color:#c2d4e8;
    text-shadow:0 1px 20px rgba(0,0,0,.9);animation:introRise 1.2s ${EASE.out} .65s both}
  .introhud-cue{margin-top:1.4rem;display:flex;align-items:center;gap:.65rem;font-size:.66rem;letter-spacing:.16em;
    color:rgba(165,204,242,.78);text-shadow:0 1px 14px rgba(0,0,0,.85);
    animation:introRise 1.2s ${EASE.out} .9s both}
  .cue-line{display:inline-block;width:16px;height:1.5px;background:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,.7)}
  :root.booting .introhud,:root.booting .introhud *{animation-play-state:paused !important}
  @keyframes introRise{from{opacity:0;transform:translate3d(0,22px,0)}to{opacity:1;transform:none}}
  @media (max-width:900px){.introhud{width:auto;right:clamp(1.6rem,5vw,4.5rem);bottom:clamp(2rem,6vh,3rem)}}

  /* ── dossier scroll area ── */
  .panel-body{margin-top:4.6rem;position:relative;z-index:1;flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;
    overflow-anchor:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;-ms-overflow-style:none;
    -webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 3.5%,#000 94%,transparent 100%);
    mask-image:linear-gradient(180deg,transparent 0%,#000 3.5%,#000 94%,transparent 100%)}
  @media (max-width:900px){.panel-body{margin-top:3.9rem}}
  .panel-body::-webkit-scrollbar{display:none;width:0;height:0}
  .sr-only{position:absolute !important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

  .panel .dz-rv{opacity:0;translate:0 18px;
    transition:opacity .7s cubic-bezier(.16,1,.3,1) var(--rd,0ms),translate .7s cubic-bezier(.16,1,.3,1) var(--rd,0ms)}
  .panel .dz-rv.dz-seen{opacity:1;translate:0 0}

  .panel .sec{padding:clamp(1.6rem,3vw,2.4rem) 0}
  .panel .sec > .wrap{padding-inline:clamp(1.1rem,3vw,1.6rem);max-width:none;margin-inline:0}
  .panel .disp{color:#eef4ff;font-weight:700;letter-spacing:-.025em;line-height:.92}
  .panel .disp em{color:#38bdf8}
  .panel .sw-m{padding-bottom:.22em;margin-bottom:-.22em}
  .panel .pill{background:rgba(56,189,248,.12);color:#7dd3fc;border:1px solid rgba(56,189,248,.35)}
  .panel .pill-soft{background:rgba(255,255,255,.06);color:#cbd5e1;border-color:rgba(255,255,255,.12)}
  .sec-lead{font-family:${FONT.sans};font-weight:500;font-size:1.05rem;line-height:1.55;color:#dbe6f7;max-width:34ch}
  .sec-sub{font-size:.76rem;line-height:1.65;color:#9cb3d1;max-width:44ch}

  .subhead{display:flex;align-items:baseline;gap:.55rem;margin-bottom:1rem;font-family:${FONT.sans};font-weight:700;font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;color:#e2e8f0}
  .subcount{font-size:.72rem;color:#38bdf8}
  .tag-pill{display:inline-flex;align-items:center;font-family:${FONT.mono};font-size:.7rem;padding:.26rem .58rem;border-radius:7px;
    background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.22);color:#bae6fd;white-space:nowrap}

  /* ── split layout: sticky left heading + right card grids ── */
  @media (min-width:901px){
    .panel .sec > .wrap,.panel .dossier-plate{padding-inline:0}
    .panel .dossier-plate{padding:1.4rem 1.6rem}
    .panel .sec > .wrap{display:grid;grid-template-columns:var(--wl) minmax(0,1fr);column-gap:clamp(2rem,4vw,4rem);align-items:start}
    .panel .sec-head{position:sticky;top:1.5rem}
    .panel .sec-body{min-width:0}
  }

  /* ── services: frosted capability cards ── */
  .svc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.9rem}
  .svc-card{display:flex;flex-direction:column;gap:.5rem;padding:1.15rem 1.2rem;border-radius:14px;
    background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09);outline:none;
    transition:border-color .28s ease,background-color .28s ease,transform .35s ${EASE.out}}
  .svc-card[data-d="0"]{border-color:rgba(56,189,248,.42);background:rgba(13,24,46,.86)}
  .svc-card:hover,.svc-card:focus-visible{border-color:#38bdf8;background:rgba(15,28,54,.9);transform:translate3d(0,-2px,0)}
  .svc-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem}
  .svc-i{font-family:${FONT.name};font-size:1.35rem;font-weight:600;line-height:1;color:#38bdf8}
  .svc-s{font-size:.66rem;letter-spacing:.08em;color:#8ea6c4;text-align:right}
  .svc-n{font-family:${FONT.sans};font-weight:600;font-size:1.05rem;line-height:1.25;color:#f8fafc;letter-spacing:-.01em}
  .svc-x{font-size:.86rem;line-height:1.55;color:#b2c2d9}

  /* ── experience: frosted timeline cards ── */
  .xp-list{display:grid;gap:.9rem}
  .xp-card{border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09);
    transition:border-color .28s ease,background-color .28s ease}
  .xp-card.open,.xp-card:hover{border-color:rgba(56,189,248,.36);background:rgba(12,21,40,.86)}
  .xp-btn{width:100%;text-align:left;padding:1.15rem 1.3rem;display:grid;gap:.32rem}
  .xp-head{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
  .xp-badge{font-size:.64rem;letter-spacing:.12em;padding:.2rem .55rem;border-radius:999px;background:rgba(255,255,255,.06);color:#94a3b8;border:1px solid rgba(255,255,255,.1)}
  .xp-badge.live{background:rgba(56,189,248,.12);color:#7dd3fc;border-color:rgba(56,189,248,.35)}
  .xp-sector{font-size:.66rem;letter-spacing:.08em;color:#7d91ad;margin-right:auto}
  .xp-plus{font-size:1.15rem;color:#38bdf8;line-height:1}
  .xp-title{font-family:${FONT.sans};font-weight:700;font-size:1.22rem;color:#f8fafc;letter-spacing:-.015em;margin-top:.15rem}
  .xp-role{font-size:.9rem;color:#93c5fd;font-weight:500}
  .xp-summary{font-size:.86rem;line-height:1.55;color:#9fb0c9;margin-top:.2rem}
  .xp-body{padding:0 1.3rem 1.25rem}
  .xp-about{font-size:.92rem;line-height:1.65;color:#dbe6f7;margin-bottom:.9rem}
  .xp-points{list-style:none;display:grid;gap:.65rem;margin-bottom:1rem}
  .xp-point{display:grid;grid-template-columns:2rem 1fr;gap:.5rem;padding:.65rem .8rem;border-radius:10px;
    background:rgba(255,255,255,.03);font-size:.88rem;line-height:1.6;color:#c2d0e4}
  .xp-num{font-size:.7rem;color:#38bdf8;padding-top:.15rem}
  .xp-tags{display:flex;flex-wrap:wrap;gap:.4rem}

  /* ── projects: 2-column visual card grid + full-span detail sheet ── */
  .filter-bar{display:flex;flex-wrap:wrap;gap:.45rem}
  .panel .chip{background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.12);color:#b2c2d9;
    padding:.44rem .8rem;border-radius:999px;font-size:.68rem}
  .panel .chip:hover{border-color:#38bdf8;color:#fff}
  .panel .chip.on{background:rgba(56,189,248,.16);border-color:#38bdf8;color:#e0f2fe}

  .pgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
  .pcard-wrap{display:flex;flex-direction:column;border-radius:15px;background:rgba(9,16,31,.8);
    border:1px solid rgba(255,255,255,.1);overflow:hidden;
    transition:border-color .28s ease,background-color .28s ease,transform .35s ${EASE.out}}
  .pcard-wrap:hover{border-color:rgba(56,189,248,.42);transform:translate3d(0,-2px,0)}
  .pcard-wrap.open{grid-column:1 / -1;border-color:rgba(56,189,248,.52);background:rgba(10,18,36,.92);transform:none}
  .pcard{display:flex;flex-direction:column;gap:.42rem;width:100%;padding:.85rem .95rem 1rem;text-align:left}
  .pcard-art{height:126px;aspect-ratio:auto;width:100%;border-radius:10px;padding:6% 12%;display:flex;align-items:center;justify-content:center;
    background:linear-gradient(155deg,rgba(16,26,48,.92),rgba(7,12,24,.88));
    border:1px solid rgba(56,189,248,.16);margin-bottom:.35rem;
    --blue:#38bdf8;--blueDeep:#1d7fd6;--sky:#7dd3fc;--panel:#101c36;--panel2:#0b1326;--ink-rgb:220 234 255;--blue-rgb:56 189 248}
  .pcard-art > div{height:100%;width:auto !important;max-width:100%}
  .pcard-art svg{height:100%;width:100%}
  .pcard-meta{display:flex;align-items:center;gap:.55rem}
  .pcard-idx{font-family:${FONT.name};font-size:1.3rem;font-weight:600;line-height:1;color:#38bdf8}
  .pcard-cat{font-size:.6rem;letter-spacing:.12em;padding:.14rem .5rem;border-radius:999px;
    border:1px solid rgba(255,255,255,.12);color:#9fb4d1}
  .pcard-open{margin-left:auto;font-size:1.1rem;color:#7dd3fc;line-height:1}
  .pcard-name{font-family:${FONT.sans};font-weight:700;font-size:1.12rem;line-height:1.25;color:#f8fafc;letter-spacing:-.015em;margin-top:.1rem}
  .pcard-tag{font-size:.85rem;line-height:1.5;color:#a9bbd4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .pcard-for{font-size:.64rem;letter-spacing:.1em;color:#7dd3fc;margin-top:.1rem}
  .pcard-for span{color:#94a3b8}
  .pcard-stack{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.35rem}

  .pd-x{display:grid;grid-template-columns:minmax(210px,3.6fr) minmax(0,6.4fr);gap:1.8rem;
    padding:1.1rem 1rem 1.25rem;border-top:1px solid rgba(255,255,255,.08)}
  .pd-head{display:grid;gap:.9rem;align-content:start}
  .pd-sub{margin:0;font-size:.9rem;color:#9cb3d1}
  .pd-preview{height:138px;border-radius:10px;border:1px solid rgba(56,189,248,.18);display:flex;align-items:center;justify-content:center;
    overflow:hidden;background:rgba(15,24,46,.85);padding:.6rem;
    --blue:#38bdf8;--blueDeep:#1d7fd6;--sky:#7dd3fc;--panel:#101c36;--panel2:#0b1326;--ink-rgb:220 234 255;--blue-rgb:56 189 248}
  .pd-preview > div{height:92% !important;width:auto !important}
  .pd-preview svg{height:100% !important;width:100% !important}
  .pd-meta{display:grid;grid-template-columns:1fr 1fr;gap:.75rem 1rem;margin:0;padding-top:.8rem;border-top:1px solid rgba(255,255,255,.1)}
  .pd-meta dt{font-size:.6rem;letter-spacing:.14em;text-transform:uppercase;color:#7f95b5;margin-bottom:.2rem}
  .pd-meta dd{margin:0;font-size:.82rem;line-height:1.4;color:#eef3ff}
  .pd-body{display:grid;gap:.85rem;align-content:start}
  .pd-row{display:grid;grid-template-columns:1fr;gap:.3rem;padding:.75rem .9rem;border-radius:10px;background:rgba(255,255,255,.03)}
  .pd-label{font-size:.64rem;letter-spacing:.14em;text-transform:uppercase;color:#38bdf8}
  .pd-row p{margin:0;font-size:.9rem;line-height:1.6;color:#d2deee}
  .pd-row p + p{margin-top:.6rem}
  .pd-row strong{color:#fff;font-weight:600}
  .pd-link{display:inline-flex;align-items:center;gap:.4rem;font-size:.86rem;color:#7dd3fc;
    text-decoration:underline;text-decoration-color:rgba(125,211,252,.4);text-underline-offset:.3em;transition:color .25s ease}
  .pd-link:hover{color:#fff}

  /* ── background: education, stack groups, principles, goals ── */
  .edu-card{padding:1.25rem 1.35rem;border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.1);margin-bottom:1.8rem}
  .edu-top{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap}
  .edu-deg{font-family:${FONT.sans};font-weight:700;font-size:1.25rem;line-height:1.25;color:#f8fafc;letter-spacing:-.015em}
  .edu-school{font-size:.92rem;color:#b8c4db;margin-top:.35rem}
  .edu-badges{display:flex;flex-wrap:wrap;gap:.45rem}
  .edu-note{font-size:.88rem;line-height:1.6;color:#9cb0ca;margin-top:.85rem;max-width:60ch}

  .stack-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.85rem;margin-bottom:1.8rem}
  .stack-card{padding:1rem 1.1rem;border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09)}
  .stack-cat{color:#7dd3fc;margin-bottom:.75rem}
  .stack-pills{display:flex;flex-wrap:wrap;gap:.4rem}

  .mindset-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:.9rem}
  .mindset-card{padding:1.15rem 1.2rem;border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09)}
  .mindset-items{display:grid;gap:.85rem}
  .mindset-item{display:grid;grid-template-columns:1.8rem 1fr;gap:.65rem;align-items:start}
  .mindset-n{font-size:.7rem;color:#38bdf8;padding-top:.2rem}
  .mindset-t{font-weight:600;font-size:.98rem;color:#f8fafc;margin-bottom:.15rem}
  .mindset-b{font-size:.84rem;line-height:1.55;color:#a9bbd4}
  .interests-box{margin-top:.9rem;padding:1.05rem 1.2rem;border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09)}

  /* ── credentials: visual certificate gallery & recognition cards ── */
  .cert-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:.9rem}
  .cert-card{border-radius:14px;background:rgba(9,16,31,.78);border:1px solid rgba(255,255,255,.1);overflow:hidden;
    transition:border-color .28s ease,transform .35s ${EASE.out}}
  .cert-card:hover{border-color:rgba(56,189,248,.45);transform:translate3d(0,-2px,0)}
  .cert-card.open{grid-column:1 / -1;border-color:#38bdf8;background:rgba(10,18,36,.92);transform:none}
  .cert-btn{display:flex;flex-direction:column;width:100%;text-align:left}
  .cert-thumb{width:100%;aspect-ratio:16 / 10;overflow:hidden;background:#070c18;border-bottom:1px solid rgba(255,255,255,.08)}
  .cert-thumb img{width:100%;height:100%;object-fit:cover;transition:transform .5s ${EASE.out}}
  .cert-card:hover .cert-thumb img{transform:scale(1.03)}
  .cert-card.open .cert-thumb{aspect-ratio:auto;max-height:480px}
  .cert-card.open .cert-thumb img{object-fit:contain;max-height:480px;margin-inline:auto}
  .cert-info{padding:.9rem 1rem 1rem;display:grid;gap:.28rem}
  .cert-top{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
  .cert-issuer{font-size:.62rem;letter-spacing:.12em;color:#38bdf8}
  .cert-date{font-size:.64rem;color:#8ea6c4}
  .cert-name{font-weight:700;font-size:1.02rem;color:#f8fafc;line-height:1.25}
  .cert-full{font-size:.82rem;color:#a9bbd4;line-height:1.45}
  .cert-hint{font-size:.6rem;letter-spacing:.14em;color:#7dd3fc;margin-top:.35rem}

  .ach-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.85rem}
  .ach-card{padding:1rem 1.1rem;border-radius:14px;background:rgba(9,16,31,.76);border:1px solid rgba(255,255,255,.09);display:grid;gap:.35rem;align-content:start}
  .ach-idx{font-size:.68rem;color:#38bdf8}
  .ach-title{font-weight:600;font-size:.98rem;color:#f8fafc;line-height:1.3}
  .ach-detail{font-size:.84rem;line-height:1.55;color:#a9bbd4}

  /* ── contact ── */
  .contact-card{padding:1.5rem 1.6rem;border-radius:16px;background:rgba(9,16,31,.82);border:1px solid rgba(255,255,255,.1)}
  .contact-mail{font-family:${FONT.serif};font-size:clamp(1.6rem,3.4vw,2.8rem);color:#38bdf8;
    border-bottom:1.5px solid rgba(56,189,248,.4);padding-bottom:.2rem;word-break:break-word;display:inline-block}
  .ghost-primary{background:#38bdf8 !important;color:#05080f !important;border-color:#38bdf8 !important;font-weight:600}
  .contact-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-top:3rem;padding-top:1.2rem;border-top:1px solid rgba(255,255,255,.1)}

  @media (max-width:767px){
    .svc-grid,.pgrid,.pd-x{grid-template-columns:1fr}
    .pd-preview{display:none}
    :root.lifted .car-stage{opacity:.36 !important;transition:opacity .6s ease}
  }
  @media (max-width:900px){
    .panel-rail{display:none}
  }
`;

export default function Portfolio() {
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const motion = !reduced;
  const [menu, setMenu] = useState(false);
  // the car's entrance has two moments: the page is uncovered part way
  // through the wipe, and the scroll is handed over only once it parks
  const [carShown, setCarShown] = useState(reduced);
  const [carParked, setCarParked] = useState(reduced);
  const dockAt = useRef(0);

  // Lock dark palette on <html> so light-OS visitors never receive dark ink on dark glass
  useEffect(() => {
    document.documentElement.dataset.theme = "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", RAW.dark.bg);
  }, []);

  // Scroll the dossier cleanly to the requested section (or back to top)
  const jump = useCallback((id) => {
    const body = document.querySelector(".panel-body");
    if (!body) return;
    if (!id || id === "top") {
      scrollPanelTo(body, 0);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 32;
    scrollPanelTo(body, y);
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!carParked) window.scrollTo(0, 0);
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = ""; };
  }, [carParked]);

  const onCarShown = useCallback(() => setCarShown(true), []);
  const onCarParked = useCallback(() => setCarParked(true), []);

  const go = useCallback((id) => {
    setMenu(false);
    jump(id);
  }, [jump]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <>
      <style>{THEME_CSS + CSS + MOTION_CSS + CAR_CSS + GARAGE_CSS}</style>
      <IntroHud />
      <HeroName />

      <CarScene reduced={reduced} onReveal={onCarShown} onDone={onCarParked} onPart={jump} progressRef={dockAt} />

      <Panel shown={carParked} mobile={mobile} motion={motion} progressRef={dockAt} />

      <Smoke />
      <Menu open={menu} go={go} mobile={mobile} />
      <TopBar open={menu} setOpen={setMenu} go={go} />

      <Analytics />
      <SpeedInsights />
    </>
  );
}
