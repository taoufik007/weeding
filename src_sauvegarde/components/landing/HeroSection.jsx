import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useI18n } from "@/lib/i18n";
import { Star, Instagram, Facebook } from "lucide-react";

// --- 1. LES ORNEMENTS (Images PNG Antiques) ---
// J'ai défini des positions différentes pour Mobile (par défaut) et PC (sm:)
const ORNAMENTS = [
  // Cygne (en bas à gauche sur mobile, en haut à gauche sur PC)
  { src: "https://cdn-icons-png.flaticon.com/512/3652/3652036.png", class: "left-[2%] bottom-[20%] w-16 sm:left-[10%] sm:top-[10%] sm:w-24 sm:bottom-auto" }, 
  // Fleurs (en haut à gauche sur mobile, en haut au centre sur PC)
  { src: "https://cdn-icons-png.flaticon.com/512/3652/3652036.png", class: "left-[5%] top-[5%] w-20 sm:left-[55%] sm:-top-6 sm:w-32" }, 
  // Médaillon (en bas à droite sur mobile, en haut à droite sur PC)
  { src: "https://cdn-icons-png.flaticon.com/512/1077/1077976.png", class: "right-[2%] bottom-[25%] w-16 sm:right-[2%] sm:top-[15%] sm:w-20" }, 
  // Enveloppe (au milieu à gauche sur mobile, à gauche sur PC)
  { src: "https://cdn-icons-png.flaticon.com/512/3194/3194763.png", class: "left-[2%] top-[40%] w-16 sm:left-0 sm:top-[45%] sm:w-24" }, 
  // Alliances (au milieu à droite sur mobile, à droite sur PC)
  { src: "https://cdn-icons-png.flaticon.com/512/3652/3652073.png", class: "right-[2%] top-[45%] w-20 sm:right-0 sm:top-[40%] sm:w-28" },
];

// --- 2. ANIMATION D'ÉCRITURE ---
function WriteOn({ text, delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span 
      ref={ref} 
      className={`write-on ${seen ? "write-on-active" : ""}`}
      style={{ "--delay": `${delay}s` }}
    >
      <span className="write-on-text">{text}</span>
      <span className="write-on-nib" aria-hidden="true" />
    </span>
  );
}

// --- 3. LE TÉLÉPHONE (AVEC VIDÉO) ---
function Phone() {
  return (
    <div className="relative z-10 mx-auto w-[260px] rounded-[2.6rem] border border-[#d6b370]/60 bg-[#0c1a15] p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,.75)] sm:w-[290px]">
      <div className="relative aspect-[390/844] overflow-hidden rounded-[2.1rem] bg-[#efe6d8]">
        
        {/* LA VIDÉO (Demo) */}
        <video
          src="/videos/demo.mov"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover object-top"
        />
        
      </div>
    </div>
  );
}

const PHOTOS = [
  ["97930a35f", "hero.alt1"],
  ["eb4f4475a", "hero.alt2"],
  ["e28ebca2f", "hero.alt3"],
];
const url = (id) => `https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/${id}_generated_image.png`;
const MORE = { fr: "Comparer les formules", en: "Compare plans", ar: "قارن الصيغ" };

// --- 4. LE HERO PRINCIPAL ---
export default function HeroSection() {
  const { t, lang } = useI18n();
  const ar = lang === "ar";

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <style>{CSS}</style>
      <div className="hr-bg text-[#f6efe0]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-5 pt-16 pb-0 sm:px-8 lg:grid lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-10 lg:py-20">
          
          {/* COLONNE GAUCHE : TEXTE */}
          <div className="flex w-full flex-col items-center text-center lg:items-start lg:text-start">
            
            {/* Étoiles */}
            <div className="hero-reveal mb-4 flex items-center gap-2">
              <div className="flex text-[#e8c987]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <span className="text-[13px] font-medium tracking-wide text-[#f6efe0]/90">
                4,9/5 · Plus de 3 000 couples
              </span>
            </div>

            <p className="hero-reveal text-[11px] uppercase tracking-[0.3em] text-[#e8c987]">
              {t("hero.label") || "FAIRE-PART DE MARIAGE DIGITAUX"}
            </p>
            
            <h1 className="hero-reveal mt-5 max-w-2xl text-[clamp(2.5rem,5vw,4.6rem)] leading-[1.1] [animation-delay:.1s]" style={ar ? { fontFamily: "Amiri, serif", lineHeight: 1.4 } : { fontFamily: "'Playfair Display', serif", fontStyle: "italic" }}>
              <WriteOn text={t("hero.title") || "Le plus beau faire-part de mariage digital au monde"} delay={0.5} />
            </h1>

            <p className="hero-reveal mx-auto mt-6 max-w-md text-[15.5px] leading-relaxed text-[#f6efe0]/80 [animation-delay:.2s] lg:mx-0">
              {t("hero.text") || "Faire-part digitaux premium, créés par un vrai designer. Animés, avec RSVP et réponses au même endroit. Dès 175 €, paiement unique."}
            </p>

            {/* Bouton principal */}
            <div className="hero-reveal mt-8 w-full sm:w-auto [animation-delay:.3s]">
              <Link to="/register" className="hr-cta flex w-full items-center justify-center gap-3 rounded-full bg-[#f6efe0] px-8 py-4 text-[12px] font-medium uppercase tracking-[0.18em] text-[#173a2d] sm:inline-flex sm:w-auto">
                {t("hero.cta") || "Découvrir les designs et démos"}
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Lien secondaire */}
            <a href="#decouvrir" className="hero-reveal mt-6 text-[14px] underline underline-offset-[6px] hover:opacity-70 [animation-delay:.35s]">
              {MORE[lang] ?? MORE.fr}
            </a>

            {/* Ligne séparatrice mobile */}
            <div className="my-8 h-px w-full max-w-xs bg-[#f6efe0]/20 lg:hidden" />

            {/* Réseaux sociaux */}
            <div className="hero-reveal flex items-center justify-center gap-8 [animation-delay:.4s] lg:justify-start lg:mt-8 lg:w-full lg:border-t lg:border-[#f6efe0]/20 lg:pt-6">
              <div className="flex items-center gap-3">
                <Instagram className="h-5 w-5 text-[#f6efe0]/80" />
                <div className="flex flex-col text-start">
                  <span className="font-heading text-lg leading-none text-[#f6efe0]">200 000+</span>
                  <span className="text-[9px] uppercase tracking-widest text-[#f6efe0]/60">Abonnés</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Facebook className="h-5 w-5 text-[#f6efe0]/80" />
                <div className="flex flex-col text-start">
                  <span className="font-heading text-lg leading-none text-[#f6efe0]">100 000+</span>
                  <span className="text-[9px] uppercase tracking-widest text-[#f6efe0]/60">Abonnés</span>
                </div>
              </div>
            </div>
          </div>

          {/* COLONNE DROITE : TÉLÉPHONE ET ORNEMENTS */}
          <div dir="ltr" className="relative mt-8 flex w-full justify-center pb-12 lg:mt-0 lg:pb-6">
            
            {/* Affichage des Ornements (Visibles sur mobile et PC) */}
            {ORNAMENTS.map((orn, i) => (
              <div
                key={i}
                className={`hr-float pointer-events-none absolute z-0 ${orn.class}`}
                style={{ animationDelay: `${-i * 0.9}s` }}
              >
                <img src={orn.src} alt="" className="h-auto w-full drop-shadow-md opacity-90" />
              </div>
            ))}
            
            {/* Le Téléphone */}
            <div className="relative z-10">
              <Phone />
            </div>
          </div>
        </div>
      </div>

      {/* PHOTOS DU BAS (Uniquement sur PC) */}
      <div className="mx-auto hidden w-full max-w-6xl px-5 pt-14 sm:px-8 lg:block lg:px-10">
        <div className="grid h-[clamp(200px,32vw,380px)] grid-cols-3 gap-2.5 overflow-hidden sm:gap-4">
          {PHOTOS.map(([id, alt], i) => (
            <div key={id} className={i === 1 ? "translate-y-[clamp(0px,4vw,64px)]" : undefined}>
              <figure className="relative m-0 h-[calc(100%+110px)] overflow-hidden rounded-t-xl bg-secondary">
                <Image src={url(id)} alt={t(alt)} fittingType="fill" className="h-full w-full object-cover object-top" loading="lazy" />
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// --- 5. LES STYLES ---
const CSS = `
.hr-bg{background:radial-gradient(60% 70% at 74% 45%,rgba(214,179,112,.2),transparent 70%),linear-gradient(180deg,#173a2d,#0e251c)}
.hr-float{animation:hr-float 6s ease-in-out infinite;}
@keyframes hr-float{50%{transform:translateY(-12px) rotate(4deg)}}
.hr-cta{transition:transform .3s,box-shadow .3s}
.hr-cta:hover{transform:translateY(-2px);box-shadow:0 14px 30px -10px rgba(0,0,0,.5)}
@media (prefers-reduced-motion:reduce){.hr-float{animation:none}}

/* Animation d'écriture */
.write-on { position: relative; display: inline-block; }
.write-on-text {
  display: inline-block;
  padding: .12em .1em;
  clip-path: inset(0 100% 0 0);
}
.write-on.write-on-active .write-on-text {
  animation: write-on-anim 2.5s cubic-bezier(.45,.05,.35,1) var(--delay) forwards;
}
.write-on-nib {
  position: absolute;
  top: 50%; left: 0;
  width: 8px; height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: #fff1c9;
  box-shadow: 0 0 12px 4px rgba(201,162,75,.9);
  opacity: 0;
}
.write-on.write-on-active .write-on-nib {
  animation: move-nib-anim 2.5s cubic-bezier(.45,.05,.35,1) var(--delay) forwards;
}
@keyframes write-on-anim { to { clip-path: inset(0 0 0 0); } }
@keyframes move-nib-anim {
  0% { left: 0; opacity: 1; }
  96% { left: 100%; opacity: 1; }
  100% { left: 100%; opacity: 0; }
}
`;