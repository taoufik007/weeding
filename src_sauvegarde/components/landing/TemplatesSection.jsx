import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { TEMPLATES } from "@/lib/templates";

/* ------------------------------------------------------------------ */
/* Les 10 modèles                                                      */
/* ------------------------------------------------------------------ */

const classique = (params) =>
  `/modeles/classique/index.html?${new URLSearchParams(params).toString()}`;

const fromTemplates = (id, fallback) => {
  const t = TEMPLATES.find((x) => x.id === id);
  return { name: t?.name ?? fallback.name, tagline: t?.tagline ?? fallback.tagline };
};

const MODELS = [
  {
    id: "edition-luxe",
    src: "/modeles/elisa-jhon/index.html",
    ...fromTemplates("edition-luxe", { name: "Édition luxe", tagline: "Raffinement et dorures" }),
  },
  {
    id: "edition-minuit",
    src: "/modeles/sarah-yanis/index.html",
    ...fromTemplates("edition-minuit", { name: "Édition minuit", tagline: "Élégance de nuit" }),
  },
  {
    id: "sauge",
    src: "/modeles/sauge-camille-adrien/index.html",
    ...fromTemplates("sauge", { name: "Sauge", tagline: "Douceur botanique" }),
  },
  {
    id: "sapin",
    name: "Sapin & or",
    tagline: "Un mariage d'hiver, chaleureux et feutré",
    src: classique({ theme: "sapin", a: "Noémie", b: "Lucas", d: "2027-12-18", v: "Chalet des Cimes", c: "Alpes" }),
  },
  {
    id: "bordeaux",
    name: "Bordeaux",
    tagline: "Profond, intemporel, très habillé",
    src: classique({ theme: "bordeaux", a: "Léa", b: "Hugo", d: "2027-09-18", v: "Château de Vaux", c: "Val de Loire" }),
  },
  {
    id: "ivoire",
    name: "Ivoire & or",
    tagline: "Le grand classique, tout en lumière",
    src: classique({ theme: "ivoire", a: "Juliette", b: "Antoine", d: "2027-07-03", v: "Villa des Pins", c: "Biarritz" }),
  },
  {
    id: "nuit",
    name: "Bleu nuit",
    tagline: "Sobre et prestigieux",
    src: classique({ theme: "nuit", a: "Clara", b: "Maxime", d: "2027-10-09", v: "Hôtel de Marigny", c: "Paris" }),
  },
  {
    id: "rose",
    name: "Rose poudré",
    tagline: "Tendre, délicat, romantique",
    src: classique({ theme: "rose", a: "Inès", b: "Karim", d: "2027-05-22", v: "Villa Rosa", c: "Côte d'Azur" }),
  },
  {
    id: "terracotta",
    name: "Terracotta",
    tagline: "Chaleur du soleil, matières naturelles",
    src: classique({ theme: "terracotta", a: "Yasmine", b: "Omar", d: "2027-04-24", v: "Riad Al Jana", c: "Marrakech" }),
  },
  {
    id: "noir",
    name: "Noir & or",
    tagline: "Spectaculaire, pour une soirée de gala",
    src: classique({ theme: "noir", a: "Margaux", b: "Théo", d: "2027-12-31", v: "Salons Hoche", c: "Paris" }),
  },
];

// Taille d'écran d'un téléphone sur laquelle les modèles sont dessinés
const PHONE_W = 390;
const PHONE_H = 844;
const CARD_W = 232; // largeur d'une carte
const GAP = 36; // espace entre deux cartes
const STEP = CARD_W + GAP;
// Marge gauche = alignée avec le titre (conteneur de 1152 px, 40 px de marge)
const PAD = "max(20px, calc((100% - 1152px) / 2 + 40px))";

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
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

// Texte qui s'écrit de gauche à droite, avec une étincelle dorée
function WriteOn({ text, className = "", duration = 2.2, delay = 0 }) {
  const [ref, seen] = useInView();
  return (
    <span
      ref={ref}
      className={`nl-write ${seen ? "nl-on" : ""} ${className}`}
      style={{ "--dur": `${duration}s`, "--del": `${delay}s` }}
    >
      <span className="nl-write-text">{text}</span>
      <span className="nl-nib" aria-hidden="true" />
    </span>
  );
}

// Valeur « aléatoire » stable (évite tout écart entre serveur et navigateur)
const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Snow({ count = 46 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + rnd(i, 1) * 4.5;
        return (
          <i
            key={i}
            className="nl-flake"
            style={{
              left: `${rnd(i, 2) * 100}%`,
              width: size,
              height: size,
              opacity: 0.35 + rnd(i, 3) * 0.55,
              filter: rnd(i, 7) > 0.8 ? "blur(1.2px)" : undefined,
              "--dx": `${(rnd(i, 4) - 0.5) * 70}px`,
              animationDuration: `${9 + rnd(i, 5) * 10}s`,
              animationDelay: `${-rnd(i, 6) * 16}s`,
            }}
          />
        );
      })}
    </div>
  );
}

function Sparkles({ count = 16 }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 8 + rnd(i, 11) * 14;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="nl-sparkle"
            style={{
              left: `${4 + rnd(i, 12) * 92}%`,
              top: `${8 + rnd(i, 13) * 84}%`,
              width: size,
              height: size,
              animationDelay: `${rnd(i, 14) * 5}s`,
              animationDuration: `${3 + rnd(i, 15) * 3}s`,
            }}
          >
            <path d="M12 0l1.8 8.2L24 12l-10.2 3.8L12 24l-1.8-8.2L0 12l10.2-3.8z" fill="#e8c987" />
          </svg>
        );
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
        <div key={i} className="relative flex-1">
          <div className="nl-wire" />
          <span
            className="nl-bulb"
            style={{
              background: BULBS[i % BULBS.length],
              color: BULBS[i % BULBS.length],
              animationDelay: `${(i % 6) * 0.4}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

// Boules de Noël suspendues
const BAUBLES = [
  { left: "3%", len: 70, size: 30, tone: "gold", delay: 0 },
  { left: "11%", len: 120, size: 38, tone: "wine", delay: 0.8 },
  { left: "21%", len: 55, size: 24, tone: "pearl", delay: 1.4 },
  { left: "79%", len: 60, size: 26, tone: "pearl", delay: 0.4 },
  { left: "88%", len: 125, size: 40, tone: "gold", delay: 1.1 },
  { left: "96%", len: 80, size: 30, tone: "wine", delay: 1.9 },
];

function Baubles() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-0 sm:block" aria-hidden="true">
      {BAUBLES.map((b, i) => (
        <div
          key={i}
          className="nl-bauble"
          style={{ left: b.left, animationDelay: `${b.delay}s` }}
        >
          <span className="nl-string" style={{ height: b.len }} />
          <span className="nl-cap" />
          <span className={`nl-ball nl-${b.tone}`} style={{ width: b.size, height: b.size }} />
        </div>
      ))}
    </div>
  );
}

function Divider() {
  return (
    <div className="mx-auto flex max-w-xs items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d6b370]/70" />
      <span className="h-2 w-2 rotate-45 bg-[#d6b370]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d6b370]/70" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Une carte : cadre téléphone + modèle                                */
/* ------------------------------------------------------------------ */

function ModelCard({ model, index }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / PHONE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <article
      data-card
      className="group shrink-0 snap-start text-center"
      style={{ width: CARD_W }}
    >
      <div className="rounded-[1.7rem] border border-[#d6b370]/45 bg-[#0c1a15] p-1.5 shadow-[0_0_46px_-14px_rgba(214,179,112,0.45),0_30px_60px_-30px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:-translate-y-1.5">
        <div
          ref={boxRef}
          className="relative overflow-hidden rounded-[1.3rem] bg-white"
          style={{ aspectRatio: `${PHONE_W} / ${PHONE_H}` }}
        >
          <iframe
            key={run}
            src={model.src}
            title={model.name}
            loading="lazy"
            className="absolute left-0 top-0 border-0"
            style={{
              width: PHONE_W,
              height: PHONE_H,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-5 text-[11px] uppercase tracking-[0.14em] text-[#f1e8d4]">
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="underline decoration-[#d6b370] underline-offset-[5px] transition-opacity hover:opacity-70"
        >
          Revoir
        </button>
        <a
          href={model.src}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-[#d6b370] underline-offset-[5px] transition-opacity hover:opacity-70"
        >
          Plein écran
        </a>
      </div>

      <h3 className="nl-script mt-6 text-[2rem] leading-none text-[#e8c987]">
        <WriteOn text={model.name} duration={1.5} delay={(index % 3) * 0.25} />
      </h3>
      <p className="mx-auto mt-2 max-w-[220px] text-[13px] leading-relaxed text-[#f1e8d4]/70">
        {model.tagline}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function TemplatesSection() {
  const [titleRef, titleSeen] = useInView(0.3);
  const [carouselRef, carouselSeen] = useInView(0.3);
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const stopped = useRef(false);
  const hovering = useRef(false);

  const goTo = useCallback((i) => {
    const el = trackRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(MODELS.length - 1, i));
    el.scrollTo({ left: next * STEP, behavior: "smooth" });
  }, []);

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setIndex(Math.max(0, Math.min(MODELS.length - 1, Math.round(el.scrollLeft / STEP))));
  }, []);

  const stopAuto = () => {
    stopped.current = true;
  };

  // Défilement doux automatique, qui s'arrête dès que le visiteur touche
  useEffect(() => {
    if (!carouselSeen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (stopped.current || hovering.current) return;
      const el = trackRef.current;
      if (!el) return;
      const cur = Math.round(el.scrollLeft / STEP);
      goTo(cur >= MODELS.length - 1 ? 0 : cur + 1);
    }, 6000);
    return () => clearInterval(id);
  }, [carouselSeen, goTo]);

  return (
    <section
      id="modeles"
      className="nl-section relative overflow-hidden border-b border-[#d6b370]/30"
    >
      <style>{CSS}</style>
      <Snow />
      <Sparkles />
      <Garland />
      <Baubles />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-lg" ref={titleRef}>
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#d6b370]">
              Les modèles
            </p>
            <p className="nl-script mt-3 text-[2.3rem] leading-none text-[#e8c987]">
              <WriteOn text="Un oui sous la neige" duration={2.4} />
            </p>
            <h2 className="mt-4 font-heading text-[clamp(1.9rem,1.2rem+2.4vw,2.9rem)] leading-tight text-[#f6efe0]">
              {TITLE.split(" ").map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span
                    className={`nl-word ${titleSeen ? "nl-on" : ""}`}
                    style={{ animationDelay: `${0.9 + i * 0.11}s` }}
                  >
                    {w}
                  </span>
                </Fragment>
              ))}
            </h2>
          </div>
          <Link
            to="/register"
            className="text-[13px] uppercase tracking-[0.16em] text-[#f6efe0] underline decoration-[#d6b370] decoration-1 underline-offset-[6px] transition-opacity hover:opacity-70"
          >
            Voir tous les modèles
          </Link>
        </div>

        <div className="mt-10">
          <Divider />
        </div>
      </div>

      {/* Carrousel */}
      <div
        ref={carouselRef}
        className="relative z-10 pb-24"
        onPointerDown={stopAuto}
        onMouseEnter={() => (hovering.current = true)}
        onMouseLeave={() => (hovering.current = false)}
      >
        <div className="nl-fade">
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="nl-track flex snap-x snap-mandatory overflow-x-auto pb-6 pt-6"
            style={{
              gap: GAP,
              paddingLeft: PAD,
              paddingRight: `max(20px, calc(100% - ${CARD_W}px - ${PAD}))`,
              scrollPaddingLeft: PAD,
            }}
          >
            {MODELS.map((m, i) => (
              <ModelCard key={m.id} model={m} index={i} />
            ))}
          </div>
        </div>

        {/* Flèches + compteur, alignés avec le titre */}
        <div className="mx-auto mt-4 flex w-full max-w-6xl items-center gap-5 px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            aria-label="Modèle précédent"
            disabled={index === 0}
            onClick={() => {
              stopAuto();
              goTo(index - 1);
            }}
            className="nl-arrow"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Modèle suivant"
            disabled={index === MODELS.length - 1}
            onClick={() => {
              stopAuto();
              goTo(index + 1);
            }}
            className="nl-arrow"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <p className="font-heading text-[15px] tabular-nums tracking-[0.2em] text-[#e8c987]">
            {String(index + 1).padStart(2, "0")}
            <span className="mx-2 text-[#d6b370]/50">/</span>
            {String(MODELS.length).padStart(2, "0")}
          </p>
          <div className="h-px max-w-[220px] flex-1 bg-[#d6b370]/25">
            <div
              className="h-px bg-[#d6b370] transition-all duration-500"
              style={{ width: `${((index + 1) / MODELS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Styles de la section                                                */
/* ------------------------------------------------------------------ */

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap");

.nl-section{background:
  radial-gradient(ellipse 70% 40% at 50% 0%,rgba(214,179,112,.16),transparent 70%),
  linear-gradient(180deg,#10281f 0%,#0b1c16 100%)}
.nl-script{font-family:"Pinyon Script",cursive;font-weight:400}

/* écriture */
.nl-write{position:relative;display:inline-block}
.nl-write-text{display:inline-block;padding:.12em .1em;clip-path:inset(0 100% 0 0)}
.nl-write.nl-on .nl-write-text{animation:nl-write var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
.nl-nib{position:absolute;top:50%;left:0;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;
  background:#fff1c9;box-shadow:0 0 10px 3px rgba(232,201,135,.9);opacity:0}
.nl-write.nl-on .nl-nib{animation:nl-nib var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
@keyframes nl-write{to{clip-path:inset(0 0 0 0)}}
@keyframes nl-nib{0%{left:0;opacity:1}96%{left:100%;opacity:1}100%{left:100%;opacity:0}}

/* mots du titre */
.nl-word{display:inline-block;opacity:0;transform:translateY(10px)}
.nl-word.nl-on{animation:nl-word .8s ease forwards}
@keyframes nl-word{to{opacity:1;transform:none}}

/* neige */
.nl-flake{position:absolute;top:-5%;border-radius:50%;background:#fff;
  box-shadow:0 0 6px rgba(255,255,255,.85);animation:nl-snow linear infinite}
@keyframes nl-snow{
  0%{top:-5%;transform:translateX(0)}
  50%{transform:translateX(var(--dx))}
  100%{top:105%;transform:translateX(0)}
}

/* étincelles dorées */
.nl-sparkle{position:absolute;opacity:0;filter:drop-shadow(0 0 5px rgba(232,201,135,.9));
  animation:nl-spark 4s ease-in-out infinite}
@keyframes nl-spark{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:.95;transform:scale(1) rotate(45deg)}}

/* guirlande */
.nl-wire{position:absolute;left:0;right:0;top:-12px;height:26px;border-bottom:1px solid rgba(214,179,112,.7);border-radius:0 0 50% 50%}
.nl-bulb{position:absolute;left:50%;top:12px;width:7px;height:11px;margin-left:-3.5px;border-radius:50% 50% 55% 55%;
  box-shadow:0 0 14px 3px currentColor;animation:nl-twinkle 2.6s ease-in-out infinite}
@keyframes nl-twinkle{0%,100%{opacity:1;filter:brightness(1.2)}50%{opacity:.4;filter:brightness(.8)}}

/* boules suspendues */
.nl-bauble{position:absolute;top:0;display:flex;flex-direction:column;align-items:center;transform-origin:top center;
  animation:nl-sway 5.5s ease-in-out infinite}
.nl-string{display:block;width:1px;background:rgba(214,179,112,.65)}
.nl-cap{display:block;width:9px;height:6px;border-radius:2px 2px 0 0;background:#c9a24b}
.nl-ball{display:block;border-radius:50%;box-shadow:0 8px 18px -6px rgba(0,0,0,.7),inset -4px -6px 10px rgba(0,0,0,.25)}
.nl-gold{background:radial-gradient(circle at 32% 28%,#fff2c6,#d6b370 45%,#8a6a28 100%)}
.nl-wine{background:radial-gradient(circle at 32% 28%,#e8a0a8,#8f2a3a 50%,#4a1019 100%)}
.nl-pearl{background:radial-gradient(circle at 32% 28%,#ffffff,#e4ddcc 55%,#a99f86 100%)}
@keyframes nl-sway{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}

/* carrousel */
.nl-track{scrollbar-width:none;-webkit-overflow-scrolling:touch}
.nl-track::-webkit-scrollbar{display:none}
.nl-fade{-webkit-mask-image:linear-gradient(90deg,#000 0,#000 92%,transparent);
  mask-image:linear-gradient(90deg,#000 0,#000 92%,transparent)}
.nl-arrow{position:relative;display:flex;flex-shrink:0;height:42px;width:42px;align-items:center;justify-content:center;
  border-radius:50%;border:1px solid rgba(214,179,112,.7);background:rgba(11,28,22,.8);color:#e8c987;
  backdrop-filter:blur(4px);transition:background .3s,opacity .3s,transform .3s}
.nl-arrow:hover:not(:disabled){background:#d6b370;color:#0b1c16}
.nl-arrow:disabled{opacity:.25;cursor:default}

@media (prefers-reduced-motion:reduce){
  .nl-flake,.nl-bulb,.nl-nib,.nl-sparkle,.nl-bauble{animation:none!important}
  .nl-sparkle{opacity:.6}
  .nl-write-text{clip-path:none!important;animation:none!important}
  .nl-word{opacity:1!important;transform:none!important;animation:none!important}
}
`;