import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

/* ------------------------------------------------------------------ */
/* VOS MODÈLES EXACTS                                                  */
/* ------------------------------------------------------------------ */

const MODELS = [
  { id: "invitation-rideau-perles", src: "/modeles/invitation-rideau-perles/index.html?mode=public&showcase=1", name: "Rideau de perles", tagline: "Un voile de perles précieuses" },
  { id: "classique", src: "/modeles/classique/index.html", name: "Classique", tagline: "classique" },
  { id: "invitation-rideau-velours", src: "/modeles/invitation-rideau-velours/index.html", name: "Rideau de velours", tagline: "Chaleur et texture du velours" },
  { id: "invitation-sceau-arche", src: "/modeles/invitation-sceau-arche/index.html", name: "Sceau d'arche", tagline: "L'élégance d'un sceau de cire" },
  { id: "sarah-yanis", src: "/modeles/sarah-yanis/index.html", name: "Édition minuit", tagline: "Élégance de nuit" },
  { id: "elisa-jhon", src: "/modeles/elisa-jhon/index.html", name: "Édition luxe", tagline: "Raffinement et dorures" },
  { id: "sauge-camille-adrien", src: "/modeles/sauge-camille-adrien/index.html", name: "Sauge", tagline: "Douceur botanique" },
];

// 3 copies pour permettre la boucle infinie sans vide
const CAROUSEL_MODELS = [...MODELS, ...MODELS, ...MODELS];
const COPIES = 3;

const PHONE_W = 390;
const PHONE_H = 844;

const TITLE = "Une base élégante, prête à devenir la vôtre";

/* ------------------------------------------------------------------ */
/* Outils d'animation                                                  */
/* ------------------------------------------------------------------ */

function useInView(threshold = 0.35) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

function WriteOn({ text, className = "", duration = 2.2, delay = 0 }) {
  const [ref, seen] = useInView();
  return (
    <span ref={ref} className={`nl-write ${seen ? "nl-on" : ""} ${className}`} style={{ "--dur": `${duration}s`, "--del": `${delay}s` }}>
      <span className="nl-write-text">{text}</span>
      <span className="nl-nib" aria-hidden="true" />
    </span>
  );
}

const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Snow({ count = 46 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + rnd(i, 1) * 4.5;
        return <i key={i} className="nl-flake" style={{ left: `${rnd(i, 2) * 100}%`, width: size, height: size, opacity: 0.35 + rnd(i, 3) * 0.55, "--dx": `${(rnd(i, 4) - 0.5) * 70}px`, animationDuration: `${9 + rnd(i, 5) * 10}s`, animationDelay: `${-rnd(i, 6) * 16}s` }} />;
      })}
    </div>
  );
}

function Sparkles({ count = 16 }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 8 + rnd(i, 11) * 14;
        return <svg key={i} viewBox="0 0 24 24" className="nl-sparkle" style={{ left: `${4 + rnd(i, 12) * 92}%`, top: `${8 + rnd(i, 13) * 84}%`, width: size, height: size, animationDelay: `${rnd(i, 14) * 5}s`, animationDuration: `${3 + rnd(i, 15) * 3}s` }}><path d="M12 0l1.8 8.2L24 12l-10.2 3.8L12 24l-1.8-8.2L0 12l10.2-3.8z" fill="#e8c987" /></svg>;
      })}
    </div>
  );
}

const BULBS = ["#f3d58b", "#e9b766", "#fff0c4", "#d9945a"];

function Garland() {
  const n = 22;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex h-14 overflow-hidden" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="relative flex-1"><div className="nl-wire" /><span className="nl-bulb" style={{ background: BULBS[i % BULBS.length], color: BULBS[i % BULBS.length], animationDelay: `${(i % 6) * 0.4}s` }} /></div>
      ))}
    </div>
  );
}

const BAUBLES = [
  { left: "3%", len: 70, size: 30, tone: "gold", delay: 0 }, { left: "11%", len: 120, size: 38, tone: "wine", delay: 0.8 },
  { left: "21%", len: 55, size: 24, tone: "pearl", delay: 1.4 }, { left: "79%", len: 60, size: 26, tone: "pearl", delay: 0.4 },
  { left: "88%", len: 125, size: 40, tone: "gold", delay: 1.1 }, { left: "96%", len: 80, size: 30, tone: "wine", delay: 1.9 },
];

function Baubles() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-0 sm:block" aria-hidden="true">
      {BAUBLES.map((b, i) => (
        <div key={i} className="nl-bauble" style={{ left: b.left, animationDelay: `${b.delay}s` }}>
          <span className="nl-string" style={{ height: b.len }} /><span className="nl-cap" /><span className={`nl-ball nl-${b.tone}`} style={{ width: b.size, height: b.size }} />
        </div>
      ))}
    </div>
  );
}

function Divider() {
  return (
    <div className="mx-auto flex max-w-xs items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d6b370]/70" /><span className="h-2 w-2 rotate-45 bg-[#d6b370]" /><span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d6b370]/70" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ScaledFrame : modèle rendu en 390×844 puis réduit                  */
/* ------------------------------------------------------------------ */

function demoModelSrc(src) {
  const separator = src.includes("?") ? "&" : "?";
  return `${src}${separator}rsvp_enabled=1`;
}

function ScaledFrame({ src, title, interactive = false }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w) setScale(w / PHONE_W);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden bg-white">
      {scale > 0 && (
        <iframe
          src={src}
          title={title}
          scrolling={interactive ? undefined : "no"}
          tabIndex={interactive ? undefined : -1}
          allow="autoplay; fullscreen"
          className={`absolute left-0 top-0 border-0 ${interactive ? "" : "pointer-events-none"}`}
          style={{
            width: PHONE_W,
            height: PHONE_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      )}
    </div>
  );
}

function ModelWatermark() {
  return (
    <div className="nl-watermark" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <img
          key={index}
          src="/img/the-unique-invite-logo.png"
          alt=""
          style={{ transform: `rotate(${index % 2 === 0 ? -8 : 8}deg)` }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carte modèle                                                        */
/* ------------------------------------------------------------------ */

function ModelCard({ model, near, onOpen }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { if (near) setMounted(true); }, [near]);

  return (
    <article data-card className="nl-card shrink-0 snap-center text-center" style={{ width: "var(--card-w)" }}>
      <button
        type="button"
        onClick={() => onOpen(model)}
        aria-label={`Ouvrir « ${model.name} » en plein écran`}
        className="nl-lift block w-full rounded-[2rem] border border-[#d6b370]/45 bg-[#0c1a15] p-2 shadow-2xl"
      >
        <div className="relative overflow-hidden rounded-[1.5rem] bg-[#10281f]" style={{ aspectRatio: `${PHONE_W} / ${PHONE_H}` }}>
          <div className="nl-script absolute inset-0 flex items-center justify-center px-4 text-[1.6rem] leading-tight text-[#e8c987]/35" aria-hidden="true">
            {model.name}
          </div>
          {mounted && <ScaledFrame src={demoModelSrc(model.src)} title={model.name} />}
        </div>
      </button>

      <div className="mt-4 flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.14em] text-[#f1e8d4]">
        <button
          type="button"
          onClick={() => onOpen(model)}
          className="underline decoration-[#d6b370] underline-offset-4 transition-opacity hover:opacity-70"
        >
          Plein écran
        </button>
      </div>

      <h3 className="nl-script mt-4 text-[1.8rem] leading-none text-[#e8c987]">{model.name}</h3>
      <p className="mx-auto mt-1 max-w-[200px] text-[12px] leading-relaxed text-[#f1e8d4]/70">{model.tagline}</p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Modale plein écran                                                  */
/* ------------------------------------------------------------------ */

const BEZEL = 22;
const RESERVED = 205;

function measureFrame() {
  const vv = window.visualViewport;
  const vh = vv ? vv.height : window.innerHeight;
  const vw = vv ? vv.width : window.innerWidth;

  const maxH = vh - RESERVED;
  const maxW = Math.min(vw - 24 - BEZEL - 2, 420);

  let h = Math.min(maxH, 800);
  let w = (h * PHONE_W) / PHONE_H;
  if (w > maxW) {
    w = maxW;
    h = (w * PHONE_H) / PHONE_W;
  }
  w = Math.max(140, Math.floor(w));
  h = Math.round((w * PHONE_H) / PHONE_W);
  return { w, h };
}

function ModelModal({ model, onClose }) {
  const closeRef = useRef(null);
  const [size, setSize] = useState(measureFrame);

  useEffect(() => {
    const onResize = () => setSize(measureFrame());
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const opener = document.activeElement;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      if (opener && typeof opener.focus === "function") opener.focus();
    };
  }, [onClose]);

  return (
    <div
      className="nl-modal z-[100] flex flex-col items-center justify-center gap-3 bg-black/85 px-3 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={model.name}
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] max-h-[760px] max-w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60"
        style={{ background: "radial-gradient(circle, rgba(214,179,112,0.22) 0%, rgba(214,179,112,0.06) 40%, transparent 70%)" }}
        aria-hidden="true"
      />

      <div
        className="relative z-20 flex items-center justify-between"
        style={{ width: size.w + BEZEL + 2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5 rounded-full border border-[#d6b370]/40 bg-[#0c1a15]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#e8c987] backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#e8c987]" />
          Aperçu plein écran
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6b370]/70 bg-[#0c1a15]/90 text-[#e8c987] shadow-[0_0_30px_-5px_rgba(214,179,112,0.6)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-[#d6b370] hover:text-[#0c1a15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8c987]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        className="relative z-10 rounded-[2.6rem] border border-[#d6b370]/60 bg-gradient-to-b from-[#1a2b22] to-[#08120d] p-2 shadow-[0_0_100px_-15px_rgba(214,179,112,0.55),0_60px_120px_-30px_rgba(0,0,0,0.95)]"
        style={{ animation: "nl-modal-in .5s cubic-bezier(.2,.7,.2,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-[2.1rem] bg-black p-[3px]">
          <div className="relative overflow-hidden rounded-[1.9rem] bg-white" style={{ width: size.w, height: size.h }}>
            <ScaledFrame src={demoModelSrc(model.src)} title={model.name} interactive />
            <ModelWatermark />
            <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black/95" aria-hidden="true" />
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 28%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.05) 100%)" }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 text-center" onClick={(e) => e.stopPropagation()}>
        <h3 className="nl-script text-[2rem] leading-none text-[#e8c987]">{model.name}</h3>
        <p className="mt-1 text-[12px] tracking-wide text-[#f1e8d4]/70">{model.tagline}</p>
      </div>

      <style>{`
        @keyframes nl-modal-in {
          from { opacity: 0; transform: scale(.94) translateY(14px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) { .nl-modal * { animation: none !important; } }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function TemplatesSection() {
  const [titleRef, titleSeen] = useInView(0.3);
  const [carouselRef, carouselSeen] = useInView(0.3);
  const trackRef = useRef(null);
  const raf = useRef(0);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const [openModel, setOpenModel] = useState(null);
  const stopped = useRef(false);
  const hovering = useRef(false);

  const closeModal = useCallback(() => setOpenModel(null), []);

  // Centre exactement la carte i dans la fenêtre, en mesurant les vraies positions
  const goTo = useCallback((i, behavior = "smooth") => {
    const el = trackRef.current;
    if (!el) return;
    const total = CAROUSEL_MODELS.length;
    const wrapped = ((i % total) + total) % total;
    const card = el.children[wrapped];
    if (!card) return;
    el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior });
  }, []);

  // Trouve la carte dont le centre est le plus proche du centre de la fenêtre
  const onScroll = useCallback(() => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const el = trackRef.current;
      if (!el) return;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < el.children.length; i++) {
        const c = el.children[i];
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      }

      // Recalage silencieux si on est dans la copie de gauche ou de droite
      if (best < MODELS.length) {
        // copie de gauche → on saute à la copie du milieu équivalente
        const target = best + MODELS.length;
        const card = el.children[target];
        if (card) {
          el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: "auto" });
          best = target;
        }
      } else if (best >= MODELS.length * 2) {
        // copie de droite → on saute à la copie du milieu équivalente
        const target = best - MODELS.length;
        const card = el.children[target];
        if (card) {
          el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: "auto" });
          best = target;
        }
      }

      indexRef.current = best;
      setIndex(best % MODELS.length);
    });
  }, []);

  const stopAuto = () => { stopped.current = true; };

  // Défilement automatique qui boucle
  useEffect(() => {
    if (!carouselSeen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (stopped.current || hovering.current || openModel || document.hidden) return;
      const next = indexRef.current + 1;
      const max = MODELS.length * 2 - 1;
      goTo(next >= max ? MODELS.length : next);
    }, 5000);
    return () => clearInterval(id);
  }, [carouselSeen, goTo, openModel]);

  // Centrer la 1ère carte du milieu au chargement
  useEffect(() => {
    if (!carouselSeen) return;
    goTo(MODELS.length, "auto");
  }, [carouselSeen, goTo]);

  useEffect(() => {
    const onResize = () => goTo(indexRef.current, "auto");
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [goTo]);

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  return (
    <section id="modeles" className="nl-section relative overflow-hidden border-b border-[#d6b370]/30">
      <style>{CSS}</style>
      <Snow /><Sparkles /><Garland /><Baubles />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-lg" ref={titleRef}>
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#d6b370]">Les modèles</p>
            <p className="nl-script mt-3 text-[2.3rem] leading-none text-[#e8c987]"><WriteOn text="Un oui sous la neige" duration={2.4} /></p>
            <h2 className="mt-4 font-heading text-[clamp(1.9rem,1.2rem+2.4vw,2.9rem)] leading-tight text-[#f6efe0]">
              {TITLE.split(" ").map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className={`nl-word ${titleSeen ? "nl-on" : ""}`} style={{ animationDelay: `${0.9 + i * 0.11}s` }}>{w}</span>
                </Fragment>
              ))}
            </h2>
          </div>
          <Link to="/register" className="text-[13px] uppercase tracking-[0.16em] text-[#f6efe0] underline decoration-[#d6b370] decoration-1 underline-offset-[6px] transition-opacity hover:opacity-70">Voir tous les modèles</Link>
        </div>
        <div className="mt-10"><Divider /></div>
      </div>

      <div
        ref={carouselRef}
        dir="ltr"
        className="relative z-10 pb-24"
        onPointerDown={stopAuto}
        onMouseEnter={() => (hovering.current = true)}
        onMouseLeave={() => (hovering.current = false)}
      >
        <div className="nl-fade">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="nl-track relative flex snap-x snap-mandatory overflow-x-auto pb-6 pt-6"
            style={{
              gap: "var(--gap)",
              paddingLeft: "calc(50% - var(--card-w) / 2)",
              paddingRight: "calc(50% - var(--card-w) / 2)",
            }}
          >
            {CAROUSEL_MODELS.map((m, i) => (
              <ModelCard
                key={`${m.id}-${i}`}
                model={m}
                near={Math.abs(i - (index + MODELS.length)) <= 2}
                onOpen={setOpenModel}
              />
            ))}
          </div>
        </div>

        <div className="mx-auto mt-4 flex w-full max-w-6xl items-center gap-5 px-5 sm:px-8 lg:px-10">
          <button aria-label="Précédent" onClick={() => { stopAuto(); goTo(indexRef.current - 1); }} className="nl-arrow"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button aria-label="Suivant" onClick={() => { stopAuto(); goTo(indexRef.current + 1); }} className="nl-arrow"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></button>
          <p className="font-heading text-[15px] tabular-nums tracking-[0.2em] text-[#e8c987]">{String(index + 1).padStart(2, "0")}<span className="mx-2 text-[#d6b370]/50">/</span>{String(MODELS.length).padStart(2, "0")}</p>
          <div className="h-px max-w-[220px] flex-1 bg-[#d6b370]/25"><div className="h-px bg-[#d6b370] transition-all duration-500" style={{ width: `${((index + 1) / MODELS.length) * 100}%` }} /></div>
        </div>
      </div>

      {openModel && <ModelModal model={openModel} onClose={closeModal} />}
    </section>
  );
}

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap");
.nl-section{--card-w:clamp(140px, 18vw, 240px);--gap:clamp(16px, 2vw, 32px);background:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(214,179,112,.16),transparent 70%),linear-gradient(180deg,#10281f 0%,#0b1c16 100%)}
.nl-script{font-family:"Pinyon Script",cursive;font-weight:400}
.nl-write{position:relative;display:inline-block}
.nl-write-text{display:inline-block;padding:.12em .1em;clip-path:inset(0 100% 0 0)}
.nl-write.nl-on .nl-write-text{animation:nl-write var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
.nl-nib{position:absolute;top:50%;left:0;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff1c9;box-shadow:0 0 10px 3px rgba(232,201,135,.9);opacity:0}
.nl-write.nl-on .nl-nib{animation:nl-nib var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
@keyframes nl-write{to{clip-path:inset(0 0 0 0)}}
@keyframes nl-nib{0%{left:0;opacity:1}96%{left:100%;opacity:1}100%{left:100%;opacity:0}}
.nl-word{display:inline-block;opacity:0;transform:translateY(10px)}
.nl-word.nl-on{animation:nl-word .8s ease forwards}
@keyframes nl-word{to{opacity:1;transform:none}}
.nl-flake{position:absolute;top:-5%;border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(255,255,255,.85);animation:nl-snow linear infinite}
@keyframes nl-snow{0%{top:-5%;transform:translateX(0)}50%{transform:translateX(var(--dx))}100%{top:105%;transform:translateX(0)}}
.nl-sparkle{position:absolute;opacity:0;filter:drop-shadow(0 0 5px rgba(232,201,135,.9));animation:nl-spark 4s ease-in-out infinite}
@keyframes nl-spark{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:.95;transform:scale(1) rotate(45deg)}}
.nl-wire{position:absolute;left:0;right:0;top:-12px;height:26px;border-bottom:1px solid rgba(214,179,112,.7);border-radius:0 0 50% 50%}
.nl-bulb{position:absolute;left:50%;top:12px;width:7px;height:11px;margin-left:-3.5px;border-radius:50% 50% 55% 55%;box-shadow:0 0 14px 3px currentColor;animation:nl-twinkle 2.6s ease-in-out infinite}
@keyframes nl-twinkle{0%,100%{opacity:1;filter:brightness(1.2)}50%{opacity:.4;filter:brightness(.8)}}
.nl-bauble{position:absolute;top:0;display:flex;flex-direction:column;align-items:center;transform-origin:top center;animation:nl-sway 5.5s ease-in-out infinite}
.nl-watermark{position:absolute;inset:0;z-index:10;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));place-items:center;overflow:hidden;pointer-events:none;padding:10px 0}
.nl-watermark img{width:min(88%,155px);height:auto;opacity:.18}
.nl-string{display:block;width:1px;background:rgba(214,179,112,.65)}
.nl-cap{display:block;width:9px;height:6px;border-radius:2px 2px 0 0;background:#c9a24b}
.nl-ball{display:block;border-radius:50%;box-shadow:0 8px 18px -6px rgba(0,0,0,.7),inset -4px -6px 10px rgba(0,0,0,.25)}
.nl-gold{background:radial-gradient(circle at 32% 28%,#fff2c6,#d6b370 45%,#8a6a28 100%)}
.nl-wine{background:radial-gradient(circle at 32% 28%,#e8a0a8,#8f2a3a 50%,#4a1019 100%)}
.nl-pearl{background:radial-gradient(circle at 32% 28%,#ffffff,#e4ddcc 55%,#a99f86 100%)}
@keyframes nl-sway{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}
.nl-track{scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;overscroll-behavior-x:contain}
.nl-track::-webkit-scrollbar{display:none}
.nl-fade{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%)}
.nl-lift{transition:transform .5s cubic-bezier(.2,.7,.2,1);cursor:pointer}
@media (hover:hover){.nl-card:hover .nl-lift{transform:translateY(-8px)}}
.nl-arrow{position:relative;display:flex;flex-shrink:0;height:42px;width:42px;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(214,179,112,.7);background:rgba(11,28,22,.8);color:#e8c987;backdrop-filter:blur(4px);transition:background .3s,opacity .3s,transform .3s}
.nl-arrow:hover:not(:disabled){background:#d6b370;color:#0b1c16}
.nl-arrow:disabled{opacity:.25;cursor:default}
.nl-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;padding-top:max(.75rem,env(safe-area-inset-top));padding-bottom:max(.75rem,env(safe-area-inset-bottom));overscroll-behavior:contain;touch-action:manipulation}
@media (max-width:640px){.nl-flake:nth-child(n+23){display:none}.nl-sparkle:nth-child(n+9){display:none}}
@media (prefers-reduced-motion:reduce){.nl-flake,.nl-bulb,.nl-nib,.nl-sparkle,.nl-bauble{animation:none!important}.nl-sparkle{opacity:.6}.nl-write-text{clip-path:none!important;animation:none!important}.nl-word{opacity:1!important;transform:none!important;animation:none!important}}
`;