import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Check } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Outils d'animation (VOS OUTILS CONSERVÉS)                          */
/* ------------------------------------------------------------------ */

function useInView(threshold = 0.3) {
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

function WriteOn({ text, duration = 2.2, delay = 0 }) {
  const [ref, seen] = useInView(0.5);
  return (
    <span ref={ref} className={`ft-write ${seen ? "ft-on" : ""}`} style={{ "--dur": `${duration}s`, "--del": `${delay}s` }}>
      <span className="ft-write-text">{text}</span>
      <span className="ft-nib" aria-hidden="true" />
    </span>
  );
}

function Words({ text, seen, start = 0.2 }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className={`ft-word ${seen ? "ft-on" : ""}`} style={{ animationDelay: `${start + i * 0.09}s` }}>{w}</span>
    </Fragment>
  ));
}

const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Snow({ count = 18 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + rnd(i, 1) * 4;
        return <i key={i} className="ft-flake" style={{ left: `${rnd(i, 2) * 100}%`, width: size, height: size, opacity: 0.35 + rnd(i, 3) * 0.5, "--dx": `${(rnd(i, 4) - 0.5) * 60}px`, animationDuration: `${10 + rnd(i, 5) * 10}s`, animationDelay: `${-rnd(i, 6) * 16}s` }} />;
      })}
    </div>
  );
}

function Sparkles({ count = 7, seed = 0 }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 8 + rnd(i + seed, 11) * 12;
        return <svg key={i} viewBox="0 0 24 24" className="ft-sparkle" style={{ left: `${4 + rnd(i + seed, 12) * 92}%`, top: `${6 + rnd(i + seed, 13) * 88}%`, width: size, height: size, animationDelay: `${rnd(i + seed, 14) * 5}s`, animationDuration: `${3 + rnd(i + seed, 15) * 3}s` }}><path d="M12 0l1.8 8.2L24 12l-10.2 3.8L12 24l-1.8-8.2L0 12l10.2-3.8z" fill="#c9a24b" /></svg>;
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
/* DONNÉES DES FONCTIONNALITÉS                                        */
/* ------------------------------------------------------------------ */

const FEATURES_DATA = [
  {
    id: "01", subtitle: "Designer", title: "Une vraie designer, pas un modèle",
    description: "Une vraie designer la rend unique, à la main, avec chaque modification demandée. Choisissez l'une de nos 39 créations et votre designer la rend unique : prénoms, textes, couleurs, photos et rubriques.",
    bullets: ["Faite à la main pour vous", "Vos textes, photos et couleurs", "Séries de modifications incluses"],
  },
  {
    id: "02", subtitle: "Retouche", title: "Elle la crée, vous l’ajustez",
    description: "Votre designer réalise la première version ; ensuite, elle est à vous. Un horaire change, ou vous voulez un autre détail ? Touchez un texte ou un dessin et modifiez-le vous-mêmes.",
    bullets: ["Textes et dessins, à l'instant", "Ou votre designer s'en charge", "Le design d'origine reste à une touche"],
  },
  {
    id: "03", subtitle: "Enveloppe", title: "Une enveloppe à vos initiales",
    description: "Vos invités la reçoivent fermée, avec un sceau de cire à vos initiales. Une touche l'ouvre, comme une invitation papier, et votre invitation apparaît.",
    bullets: ["Sceau à vos initiales", "Aux couleurs de votre création"],
  },
  {
    id: "04", subtitle: "RSVP", title: "Ils répondent dans l'invitation",
    description: "Chaque invité répond dans l'invitation : présence, nombre de personnes, allergies, navette ou toute question de votre choix. Toutes les réponses arrivent dans votre tableau de bord.",
    bullets: ["Vos propres questions", "Menus et allergies déjà comptés", "Connecté à votre Wedding Hub"],
  },
  {
    id: "05", subtitle: "Langues", title: "Dans votre langue et celle de vos invités",
    description: "Rédigez-la en une ou plusieurs langues. Chaque invité change de langue d'une touche et toute l'invitation change avec lui.",
    bullets: ["Toutes les langues du monde", "Plusieurs langues dans une même invitation"],
  },
  {
    id: "06", subtitle: "Wedding Hub", title: "Pilotez tout le mariage depuis votre Hub",
    description: "Avec votre commande, vous accédez au Yes Wedding Hub, où vous gérez tout : l'invitation, les réponses, les invités, les messages, le plan de table et le budget.",
    bullets: ["Tout au même endroit", "Connecté à vos RSVP", "Sur ordinateur et mobile"],
  },
  {
    id: "08", subtitle: "Plan de table", title: "Votre plan de table, d'une touche",
    description: "Placez tout le monde automatiquement : les groupes restent ensemble et vos règles sont respectées. Déplacez ensuite qui vous voulez.",
    bullets: ["Placement automatique, avec règles", "Menus et allergies pour le traiteur"],
  },
  {
    id: "09", subtitle: "Messages", title: "Rappels et messages à tous vos invités",
    description: "Écrivez une fois, tout le monde le reçoit : rappels RSVP seulement à ceux qui n'ont pas répondu, nouvelles, hôtel ou remerciements.",
    bullets: ["Par e-mail ou WhatsApp", "Seulement à qui en a besoin", "Au design de votre invitation"],
  },
];

function FeatureItem({ feature, index }) {
  const [ref, seen] = useInView(0.2);
  const delay = (index % 2) * 0.15;

  return (
    <div
      ref={ref}
      className={`ft-feature group flex flex-col md:flex-row gap-6 md:gap-16 ${seen ? "ft-on" : ""}`}
      style={{ "--del": `${delay}s` }}
    >
      {/* Numéro et sous-titre (colonne gauche) */}
      <div className="md:w-32 flex-shrink-0 md:text-right border-b border-border/40 md:border-b-0 md:border-r md:pr-8 md:border-border pb-4 md:pb-0">
        <span className="font-display text-[13px] tracking-[0.2em] text-accent">{feature.id} / 10</span>
        <h3 className="mt-2 font-heading text-[22px] leading-snug text-foreground">
          <span className="ft-underline">{feature.subtitle}</span>
        </h3>
      </div>

      {/* Contenu (colonne droite) */}
      <div className="ft-copy flex-1">
        <h4 className="font-heading text-[24px] md:text-[28px] leading-tight text-foreground">
          {feature.title}
        </h4>
        <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground max-w-xl">
          {feature.description}
        </p>
        <ul className="mt-5 space-y-2.5">
          {feature.bullets.map((bullet, i) => (
            <li key={i} className="flex items-center gap-3 text-[13px] font-medium text-foreground/80">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/10 text-accent">
                <Check className="h-3 w-3" strokeWidth={2.5} />
              </span>
              {bullet}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function FeaturesSection() {
  const { t } = useI18n();
  const [titleRef, titleSeen] = useInView(0.3);
  const [ctaRef, ctaSeen] = useInView(0.25);

  
}

/* ------------------------------------------------------------------ */
/* Vos styles (TOTALEMENT CONSERVÉS)                                  */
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

/* écriture de droite à gauche (arabe) */
[dir="rtl"] .ft-write-text{clip-path:inset(0 0 0 100%)}
[dir="rtl"] .ft-nib{left:auto;right:0;margin:-3px -3px 0 0}
[dir="rtl"] .ft-write.ft-on .ft-nib{animation-name:ft-nib-rtl}
@keyframes ft-nib-rtl{0%{right:0;opacity:1}96%{right:100%;opacity:1}100%{right:100%;opacity:0}}
[dir="rtl"] .ft-rule{transform-origin:right;background:linear-gradient(270deg,#b8975a,rgba(184,151,90,.25) 60%,rgba(34,31,27,.12))}
[dir="rtl"] .ft-underline{background-position:right bottom}
[dir="rtl"] .ft-cta::before{clip-path:inset(0 0 100% 100%)}
[dir="rtl"] .ft-cta.ft-on::before{clip-path:inset(0 0 0 0)}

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
.ft-feature.ft-on .ft-copy{animation:ft-rise .9s ease calc(var(--del) + .35s) forwards}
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