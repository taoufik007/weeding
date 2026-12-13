import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Users, Mail, Download, BellRing } from "lucide-react";

const FEATURES = [
  {
    icon: Users,
    title: "Réponses en temps réel",
    text: "Chaque invité confirme sa présence, son nombre de convives et laisse un mot. La liste se met à jour aussitôt.",
  },
  {
    icon: Mail,
    title: "Option courrier",
    text: "Choisissez le format, le papier et la finition, puis récupérez les adresses collectées pour l'impression et l'envoi.",
  },
  {
    icon: Download,
    title: "Export de la liste",
    text: "Téléchargez vos invités — présents, absents, en attente — en CSV pour votre traiteur ou votre plan de table.",
  },
  {
    icon: BellRing,
    title: "Relances en un clic",
    text: "Un message prêt à copier pour les invités sans réponse, avec leur lien personnel. Sans relancer tout le monde.",
  },
];

const TITLE = "Tout ce qu'il faut pour ne rien perdre de vue";
const CTA_TITLE = "Votre mariage mérite une invitation à sa hauteur";

/* ------------------------------------------------------------------ */
/* Outils d'animation                                                  */
/* ------------------------------------------------------------------ */

function useInView(threshold = 0.3) {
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

// Texte qui s'écrit de gauche à droite avec une étincelle dorée
function WriteOn({ text, duration = 2.2, delay = 0 }) {
  const [ref, seen] = useInView(0.5);
  return (
    <span
      ref={ref}
      className={`ft-write ${seen ? "ft-on" : ""}`}
      style={{ "--dur": `${duration}s`, "--del": `${delay}s` }}
    >
      <span className="ft-write-text">{text}</span>
      <span className="ft-nib" aria-hidden="true" />
    </span>
  );
}

// Titre dont les mots apparaissent un à un
function Words({ text, seen, start = 0.2 }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span
        className={`ft-word ${seen ? "ft-on" : ""}`}
        style={{ animationDelay: `${start + i * 0.09}s` }}
      >
        {w}
      </span>
    </Fragment>
  ));
}

// Valeur « aléatoire » stable (pas d'écart entre serveur et navigateur)
const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Snow({ count = 18 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + rnd(i, 1) * 4;
        return (
          <i
            key={i}
            className="ft-flake"
            style={{
              left: `${rnd(i, 2) * 100}%`,
              width: size,
              height: size,
              opacity: 0.35 + rnd(i, 3) * 0.5,
              "--dx": `${(rnd(i, 4) - 0.5) * 60}px`,
              animationDuration: `${10 + rnd(i, 5) * 10}s`,
              animationDelay: `${-rnd(i, 6) * 16}s`,
            }}
          />
        );
      })}
    </div>
  );
}

function Sparkles({ count = 7, seed = 0 }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 8 + rnd(i + seed, 11) * 12;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="ft-sparkle"
            style={{
              left: `${4 + rnd(i + seed, 12) * 92}%`,
              top: `${6 + rnd(i + seed, 13) * 88}%`,
              width: size,
              height: size,
              animationDelay: `${rnd(i + seed, 14) * 5}s`,
              animationDuration: `${3 + rnd(i + seed, 15) * 3}s`,
            }}
          >
            <path d="M12 0l1.8 8.2L24 12l-10.2 3.8L12 24l-1.8-8.2L0 12l10.2-3.8z" fill="#c9a24b" />
          </svg>
        );
      })}
    </div>
  );
}

function Divider() {
  return (
    <div className="flex max-w-[220px] items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#b8975a]/70" />
      <span className="h-2 w-2 rotate-45 bg-[#b8975a]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#b8975a]/70" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Une fonctionnalité                                                  */
/* ------------------------------------------------------------------ */

function Feature({ icon: Icon, title, text, index }) {
  const [ref, seen] = useInView(0.3);
  const delay = (index % 2) * 0.15;
  return (
    <div
      ref={ref}
      className={`ft-feature group flex gap-4 ${seen ? "ft-on" : ""}`}
      style={{ "--del": `${delay}s` }}
    >
      <span className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-accent transition-colors duration-500 group-hover:bg-foreground group-hover:text-background">
        {/* cercle doré qui se dessine */}
        <svg className="ft-ring absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)]" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="19.3" fill="none" stroke="#b8975a" strokeWidth="1" pathLength="1" />
        </svg>
        <Icon className="ft-icon h-4 w-4" strokeWidth={1.5} />
      </span>
      <div className="ft-copy">
        <h3 className="font-heading text-[21px] leading-snug">
          <span className="ft-underline">{title}</span>
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function FeaturesSection() {
  const [titleRef, titleSeen] = useInView(0.3);
  const [gridRef, gridSeen] = useInView(0.12);
  const [ctaRef, ctaSeen] = useInView(0.25);

  return (
    <section id="fonctionnalites" className="relative overflow-hidden border-b border-border/60 bg-background">
      <style>{CSS}</style>
      <Snow count={14} />
      <Sparkles count={6} seed={3} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-xl" ref={titleRef}>
          <p className="label-caps">Fonctionnalités</p>
          <p className="ft-script mt-3 text-[2.2rem] leading-none text-[#9b2c2c]">
            <WriteOn text="Rien n'est laissé au hasard" duration={2.4} />
          </p>
          <h2 className="mt-4 font-heading text-[clamp(1.9rem,1.2rem+2.4vw,2.9rem)] leading-tight">
            <Words text={TITLE} seen={titleSeen} start={0.9} />
          </h2>
        </div>

        <div ref={gridRef} className="mt-14">
          {/* ligne dorée qui s'étire */}
          <div className={`ft-rule ${gridSeen ? "ft-on" : ""}`} aria-hidden="true" />
          <div className="grid gap-10 pt-10 sm:grid-cols-2 sm:gap-x-14 sm:gap-y-12">
            {FEATURES.map((f, i) => (
              <Feature key={f.title} {...f} index={i} />
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8 lg:px-10">
        <div
          ref={ctaRef}
          className={`ft-cta relative overflow-hidden rounded-sm border border-border bg-secondary/40 px-6 py-16 text-center sm:px-12 ${ctaSeen ? "ft-on" : ""}`}
        >
          <Snow count={16} />
          <Sparkles count={8} seed={9} />

          <div className="relative z-10 flex flex-col items-center gap-6">
            <p className="label-caps">Commencez aujourd'hui</p>
            <p className="ft-script text-[2.3rem] leading-none text-[#9b2c2c]">
              <WriteOn text="Votre histoire commence ici" duration={2.4} />
            </p>
            <Divider />
            <h2 className="max-w-xl font-heading text-[clamp(1.8rem,1.2rem+2vw,2.6rem)] leading-tight">
              <Words text={CTA_TITLE} seen={ctaSeen} start={0.8} />
            </h2>
            <p className="ft-fade max-w-md text-[13.5px] leading-relaxed text-muted-foreground" style={{ "--del": "1.6s" }}>
              Créez votre compte, choisissez un modèle et partagez votre premier lien en quelques
              minutes.
            </p>
            <Link
              to="/register"
              className="ft-fade ft-button group mt-2 inline-flex h-11 items-center overflow-hidden rounded-sm bg-accent px-6 text-[12px] uppercase tracking-[0.16em] text-accent-foreground transition-colors hover:bg-accent/90"
              style={{ "--del": "1.9s" }}
            >
              <span className="relative z-10">Créer mon faire-part</span>
            </Link>
            <p className="ft-fade text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground" style={{ "--del": "2.2s" }}>
              Invités en France et à l'étranger
            </p>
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
.ft-script{font-family:"Pinyon Script",cursive;font-weight:400}

/* écriture */
.ft-write{position:relative;display:inline-block}
.ft-write-text{display:inline-block;padding:.12em .1em;clip-path:inset(0 100% 0 0)}
.ft-write.ft-on .ft-write-text{animation:ft-write var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
.ft-nib{position:absolute;top:50%;left:0;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;
  background:#fff1c9;box-shadow:0 0 10px 3px rgba(201,162,75,.85);opacity:0}
.ft-write.ft-on .ft-nib{animation:ft-nib var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
@keyframes ft-write{to{clip-path:inset(0 0 0 0)}}
@keyframes ft-nib{0%{left:0;opacity:1}96%{left:100%;opacity:1}100%{left:100%;opacity:0}}

/* mots */
.ft-word{display:inline-block;opacity:0;transform:translateY(10px)}
.ft-word.ft-on{animation:ft-rise .8s ease forwards}
@keyframes ft-rise{to{opacity:1;transform:none}}

/* apparition douce */
.ft-fade{opacity:0;transform:translateY(12px)}
.ft-cta.ft-on .ft-fade{animation:ft-rise .9s ease var(--del) forwards}

/* ligne dorée */
.ft-rule{height:1px;background:linear-gradient(90deg,#b8975a,rgba(184,151,90,.25) 60%,rgba(34,31,27,.12));
  transform:scaleX(0);transform-origin:left}
.ft-rule.ft-on{animation:ft-stretch 1.6s cubic-bezier(.5,0,.2,1) forwards}
@keyframes ft-stretch{to{transform:scaleX(1)}}

/* fonctionnalité */
.ft-feature .ft-copy{opacity:0;transform:translateY(14px)}
.ft-feature .ft-icon{opacity:0;transform:scale(.6)}
.ft-feature .ft-ring{transform:rotate(-90deg)}
.ft-feature .ft-ring circle{stroke-dasharray:1;stroke-dashoffset:1}
.ft-feature.ft-on .ft-copy{animation:ft-rise .9s ease calc(var(--del) + .35s) forwards}
.ft-feature.ft-on .ft-icon{animation:ft-pop .6s cubic-bezier(.3,1.5,.5,1) calc(var(--del) + .9s) forwards}
.ft-feature.ft-on .ft-ring circle{animation:ft-draw 1.3s cubic-bezier(.5,0,.2,1) var(--del) forwards}
@keyframes ft-draw{to{stroke-dashoffset:0}}
@keyframes ft-pop{to{opacity:1;transform:none}}
.ft-underline{background:linear-gradient(#b8975a,#b8975a) left bottom/0 1px no-repeat;padding-bottom:2px;transition:background-size .6s ease}
.ft-feature:hover .ft-underline{background-size:100% 1px}

/* encadré d'appel à l'action : double filet doré, comme un faire-part */
.ft-cta::before{content:"";position:absolute;inset:8px;border:1px solid rgba(184,151,90,.5);border-radius:2px;pointer-events:none;
  clip-path:inset(0 100% 100% 0);transition:clip-path 1.6s cubic-bezier(.5,0,.2,1)}
.ft-cta.ft-on::before{clip-path:inset(0 0 0 0)}

/* bouton : reflet doré */
.ft-button{position:relative}
.ft-button::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;
  background:linear-gradient(100deg,transparent,rgba(232,201,135,.55),transparent);transform:skewX(-20deg)}
.ft-cta.ft-on .ft-button::after{animation:ft-shine 4.5s ease-in-out 3s infinite}
@keyframes ft-shine{0%{left:-60%}35%,100%{left:140%}}

/* neige, étincelles */
.ft-flake{position:absolute;top:-5%;border-radius:50%;background:#fff;
  box-shadow:0 0 0 1px rgba(140,152,166,.32),0 1px 5px rgba(120,135,150,.25);animation:ft-snow linear infinite}
@keyframes ft-snow{
  0%{top:-5%;transform:translateX(0)}
  50%{transform:translateX(var(--dx))}
  100%{top:105%;transform:translateX(0)}
}
.ft-sparkle{position:absolute;opacity:0;filter:drop-shadow(0 0 4px rgba(201,162,75,.7));animation:ft-spark 4s ease-in-out infinite}
@keyframes ft-spark{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:.9;transform:scale(1) rotate(45deg)}}

@media (prefers-reduced-motion:reduce){
  .ft-flake,.ft-sparkle,.ft-nib,.ft-button::after{animation:none!important}
  .ft-sparkle{opacity:.5}
  .ft-write-text{clip-path:none!important;animation:none!important}
  .ft-word,.ft-fade,.ft-feature .ft-copy,.ft-feature .ft-icon{opacity:1!important;transform:none!important;animation:none!important}
  .ft-feature .ft-ring circle{stroke-dashoffset:0!important;animation:none!important}
  .ft-rule{transform:none!important;animation:none!important}
  .ft-cta::before{clip-path:none!important;transition:none!important}
}
`;