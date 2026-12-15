import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { LanguageSwitcher, useI18n } from "@/lib/i18n";

// Mise en page partagée par les pages de connexion, d'inscription, etc.
// Même univers que l'accueil : ivoire, filets dorés, écriture manuscrite.
//
//   icon     (facultatif) petite icône dans un cercle doré
//   label    (facultatif) petit titre en majuscules
//   script   (facultatif) phrase manuscrite qui s'écrit
//   photo    (facultatif) 0, 1 ou 2 : photo de la colonne de droite
//   title, subtitle, footer, children : comme avant

const PHOTOS = [
  "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/97930a35f_generated_image.png",
  "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/eb4f4475a_generated_image.png",
  "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/e28ebca2f_generated_image.png",
];

/* ------------------------------------------------------------------ */
/* Outils d'animation                                                  */
/* ------------------------------------------------------------------ */

function useInView(threshold = 0.5) {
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

function WriteOn({ text, duration = 2.2, delay = 0 }) {
  const [ref, seen] = useInView();
  return (
    <span
      ref={ref}
      className={`au-write ${seen ? "au-on" : ""}`}
      style={{ "--dur": `${duration}s`, "--del": `${delay}s` }}
    >
      <span className="au-write-text">{text}</span>
      <span className="au-nib" aria-hidden="true" />
    </span>
  );
}

const rnd = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Snow({ count = 16 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + rnd(i, 1) * 4;
        return (
          <i
            key={i}
            className="au-flake"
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

function Sparkles({ count = 6, seed = 0 }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const size = 8 + rnd(i + seed, 11) * 12;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="au-sparkle"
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

/* ------------------------------------------------------------------ */
/* Mise en page                                                        */
/* ------------------------------------------------------------------ */

export function AuthLayout({ icon: Icon, label, script, photo = 0, title, subtitle, footer, children }) {
  const { t, dir } = useI18n();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <style>{CSS}</style>
      <Snow />
      <Sparkles seed={2} />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8 lg:px-10">
        <Link to="/" lang="en" aria-label="The Unique Invite, accueil" className="flex items-center gap-2">
          <img src="/favicon.png" alt="" className="h-10 w-10 rounded-full border border-[#d6b370]/60 bg-[#fbf6e8] p-0.5" />
          <span className="text-[25px] leading-none" style={{ fontFamily: '"Pinyon Script", cursive' }}>The Unique Invite</span>
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-2 sm:px-8 lg:min-h-[calc(100vh-92px)] lg:grid-cols-2 lg:gap-20 lg:px-10 lg:pb-20">
        {/* Colonne du formulaire */}
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="au-rise mb-8 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft
              className="h-4 w-4"
              strokeWidth={1.5}
              style={{ transform: dir === "rtl" ? "scaleX(-1)" : undefined }}
              aria-hidden="true"
            />
            {t("auth.back")}
          </Link>

          <div className="mb-8 text-center lg:text-start">
            {Icon && (
              <span className="au-rise mb-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#b8975a]/60 text-accent">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              </span>
            )}
            {label && (
              <p className="label-caps au-rise" style={{ "--del": "0.05s" }}>
                {label}
              </p>
            )}
            {script && (
              <p className="au-script mt-3 text-[2.1rem] leading-none text-[#9b2c2c]">
                <WriteOn text={script} duration={2} delay={0.3} />
              </p>
            )}
            <h1
              className="au-rise mt-4 font-heading text-[clamp(1.9rem,1.3rem+2.2vw,2.7rem)] font-normal leading-tight"
              style={{ "--del": "0.2s" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className="au-rise mt-3 text-[14.5px] leading-relaxed text-muted-foreground"
                style={{ "--del": "0.3s" }}
              >
                {subtitle}
              </p>
            )}
          </div>

          <div
            className="au-card au-rise rounded-sm border border-border bg-card p-7 text-card-foreground sm:p-9"
            style={{ "--del": "0.4s" }}
          >
            {children}
          </div>

          {footer && (
            <p className="mt-6 text-center text-[13px] text-muted-foreground lg:text-start">{footer}</p>
          )}
        </div>

        {/* Photo en arche (ordinateur seulement) */}
        <div className="au-rise relative mx-auto hidden w-full max-w-[400px] lg:block" style={{ "--del": "0.3s" }} aria-hidden="true">
          <div className="relative rounded-t-[220px] border border-[#b8975a]/55 p-2">
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-[212px] bg-secondary">
              <img
                src={PHOTOS[photo] ?? PHOTOS[0]}
                alt=""
                className="au-zoom h-full w-full object-cover object-top"
                loading="eager"
              />
            </div>
            <Sparkles count={5} seed={7} />
          </div>
          <p className="au-script mt-6 text-center text-[2rem] leading-none text-[#9b2c2c]">
            <WriteOn text={t("auth.caption")} duration={2.4} delay={1.2} />
          </p>
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap");
.au-script{font-family:"Pinyon Script",cursive;font-weight:400}

/* apparition douce */
.au-rise{opacity:0;transform:translateY(14px);animation:au-rise .9s ease var(--del,0s) forwards}
@keyframes au-rise{to{opacity:1;transform:none}}

/* double filet doré, comme un faire-part */
.au-card{position:relative}
.au-card::before{content:"";position:absolute;inset:7px;border:1px solid rgba(184,151,90,.45);border-radius:2px;pointer-events:none;
  clip-path:inset(0 100% 100% 0);animation:au-trace 1.8s cubic-bezier(.5,0,.2,1) .6s forwards}
[dir="rtl"] .au-card::before{clip-path:inset(0 0 100% 100%)}
@keyframes au-trace{to{clip-path:inset(0 0 0 0)}}

/* écriture */
.au-write{position:relative;display:inline-block}
.au-write-text{display:inline-block;padding:.12em .1em;clip-path:inset(0 100% 0 0)}
[dir="rtl"] .au-write-text{clip-path:inset(0 0 0 100%)}
.au-write.au-on .au-write-text{animation:au-write var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
.au-nib{position:absolute;top:50%;left:0;width:7px;height:7px;margin:-3px 0 0 -3px;border-radius:50%;
  background:#fff1c9;box-shadow:0 0 10px 3px rgba(201,162,75,.85);opacity:0}
[dir="rtl"] .au-nib{left:auto;right:0;margin:-3px -3px 0 0}
.au-write.au-on .au-nib{animation:au-nib var(--dur) cubic-bezier(.45,.05,.35,1) var(--del) forwards}
[dir="rtl"] .au-write.au-on .au-nib{animation-name:au-nib-rtl}
@keyframes au-write{to{clip-path:inset(0 0 0 0)}}
@keyframes au-nib{0%{left:0;opacity:1}96%{left:100%;opacity:1}100%{left:100%;opacity:0}}
@keyframes au-nib-rtl{0%{right:0;opacity:1}96%{right:100%;opacity:1}100%{right:100%;opacity:0}}

/* photo : zoom très lent */
.au-zoom{animation:au-zoom 26s ease-in-out infinite alternate}
@keyframes au-zoom{to{transform:scale(1.08)}}

/* bouton : reflet doré */
.au-button::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;
  background:linear-gradient(100deg,transparent,rgba(232,201,135,.55),transparent);transform:skewX(-20deg);
  animation:au-shine 5s ease-in-out 2.5s infinite}
@keyframes au-shine{0%{left:-60%}35%,100%{left:140%}}

/* neige, étincelles */
.au-flake{position:absolute;top:-5%;border-radius:50%;background:#fff;
  box-shadow:0 0 0 1px rgba(140,152,166,.32),0 1px 5px rgba(120,135,150,.25);animation:au-snow linear infinite}
@keyframes au-snow{
  0%{top:-5%;transform:translateX(0)}
  50%{transform:translateX(var(--dx))}
  100%{top:105%;transform:translateX(0)}
}
.au-sparkle{position:absolute;opacity:0;filter:drop-shadow(0 0 4px rgba(201,162,75,.7));animation:au-spark 4s ease-in-out infinite}
@keyframes au-spark{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:.9;transform:scale(1) rotate(45deg)}}

@media (prefers-reduced-motion:reduce){
  .au-flake,.au-sparkle,.au-nib,.au-zoom,.au-button::after{animation:none!important}
  .au-sparkle{opacity:.5}
  .au-rise{opacity:1!important;transform:none!important;animation:none!important}
  .au-write-text{clip-path:none!important;animation:none!important}
  .au-card::before{clip-path:none!important;animation:none!important}
}
`;