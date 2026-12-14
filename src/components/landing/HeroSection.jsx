import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Star, Instagram, Facebook } from "lucide-react";

// --- 1. VOS IMAGES (inchangées) ---
const ORNAMENTS = [
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11.png", class: "left-1/2 -translate-x-1/2 -top-16 w-12 sm:-top-24 sm:w-20" },
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11 (3).png", class: "left-[-20px] top-[15%] w-16 sm:left-[-40px] sm:top-[10%] sm:w-24" },
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11 (5).png", class: "right-[-10px] top-[20%] w-20 sm:right-[-30px] sm:top-[15%] sm:w-28" },
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11 (2).png", class: "left-[-10px] top-[45%] w-12 sm:left-[-20px] sm:top-[40%] sm:w-16" },
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11 (4).png", class: "right-[-10px] bottom-[35%] w-16 sm:right-[-20px] sm:bottom-[30%] sm:w-20" },
  { src: "/img/WhatsApp Image 2026-12-14 at 00.59.11 (1).png", class: "left-[-20px] bottom-[15%] w-16 sm:left-[-30px] sm:bottom-[10%] sm:w-24" },
  { src: "/img/WhatsApp Image 2026-12-14 at 01.00.18.jpeg", class: "left-[10%] -bottom-8 w-12 sm:left-[15%] sm:-bottom-12 sm:w-16" },
  { src: "/img/WhatsApp Image 2026-12-14 at 01.00.18 (1).png", class: "right-[10%] -bottom-8 w-12 sm:right-[15%] sm:-bottom-12 sm:w-16" },
  { src: "/img/WhatsApp Image 2026-12-14 at 01.00.18 (1) (1).png", class: "left-1/2 -translate-x-1/2 -bottom-8 w-12 sm:-bottom-12 sm:w-16" },
];

const MORE = { fr: "Comparer les formules", en: "Compare plans", ar: "قارن الصيغ" };

// --- 2. LE TÉLÉPHONE, posé devant une arche dorée ---
function Phone() {
  return (
    <div className="hero-reveal relative z-20 mx-auto w-fit">
      {/* Double arche : le motif d'architecture qui encadre l'écran */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -bottom-6 -top-10 rounded-t-[999px] border border-[#d6b370]/45 sm:-inset-x-9 sm:-top-14"
      />
      <div
        aria-hidden="true"
        className="absolute -inset-x-11 -bottom-6 -top-[4.5rem] rounded-t-[999px] border border-[#d6b370]/20 sm:-inset-x-16 sm:-top-24"
      />

      <div className="relative w-[236px] rounded-[2.4rem] border border-[#d6b370]/50 bg-[#0a1812] p-[6px] shadow-[0_50px_90px_-35px_rgba(0,0,0,.85)] sm:w-[272px]">
        <div className="relative aspect-[390/844] overflow-hidden rounded-[2rem] bg-[#efe6d8]">
          <video
  autoPlay
  loop
  muted
  playsInline
  preload="metadata"
  poster="/videos/demo-poster.jpg"
  className="h-full w-full object-cover object-top"
>
  <source src="/videos/demo.mp4" type="video/mp4" />
</video>
        </div>
      </div>
    </div>
  );
}

// --- 3. LE HERO PRINCIPAL ---
export default function HeroSection() {
  const { t, lang } = useI18n();
  const ar = lang === "ar";

  return (
    <section
      className="relative flex min-h-[calc(100svh-64px)] w-full flex-col justify-center overflow-x-clip text-[#f6efe0]"
      style={{
        backgroundColor: "#143126",
        backgroundImage:
          "radial-gradient(60% 55% at 78% 45%, rgba(232,201,135,.13) 0%, rgba(232,201,135,0) 70%), radial-gradient(90% 70% at 0% 0%, #1b4636 0%, rgba(27,70,54,0) 60%)",
      }}
    >
      {/* Animation d'entrée unique, désactivée si l'utilisateur préfère moins de mouvement */}
      <style>{`
        @keyframes hero-reveal { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .hero-reveal { animation: hero-reveal 1.1s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .hero-reveal { animation: none; } }
      `}</style>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-6 pb-14 pt-12 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:px-12 lg:py-16">
        {/* --- COLONNE GAUCHE (TEXTE) --- */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
          {/* Preuve sociale : une seule ligne, discrète */}
          <div className="flex items-center gap-3">
            <div className="flex text-[#e8c987]" aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <span className="h-3.5 w-px bg-[#f6efe0]/25" aria-hidden="true" />
            <span className="text-[12.5px] tracking-wide text-[#f6efe0]/85">
              <span className="font-medium text-[#f6efe0]">4,9/5</span> par plus de 3 000 couples
            </span>
          </div>

          <p className="mt-9 flex items-center gap-3 text-[12.5px] tracking-[0.14em] text-[#e8c987]">
            <span className="h-px w-8 bg-[#e8c987]/60" aria-hidden="true" />
            {t("hero.label")}
          </p>

          <h1
            className="mt-5 max-w-[15ch] text-[clamp(2.5rem,5.2vw,4.7rem)] font-light text-[#f6efe0] sm:max-w-[18ch]"
            style={
              ar
                ? { fontFamily: "Amiri, serif", lineHeight: 1.45 }
                : {
                    fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                    fontStyle: "italic",
                    lineHeight: 1.04,
                    letterSpacing: "-0.015em",
                  }
            }
          >
            {t("hero.title")}
          </h1>

          <p className="mt-6 max-w-[34ch] text-[15px] leading-[1.75] text-[#f6efe0]/75 sm:max-w-[40ch]">
            {t("hero.text")}
          </p>

          <div className="mt-9 flex w-full flex-col items-center gap-5 sm:w-auto sm:flex-row sm:gap-8">
            <Link
              to="/register"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#f6efe0] px-9 py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#143126] shadow-[0_14px_30px_-14px_rgba(232,201,135,.6)] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c987] sm:w-auto"
            >
              {t("hero.cta")}
            </Link>

            <a
              href="#decouvrir"
              className="text-[13.5px] text-[#f6efe0]/90 underline decoration-[#d6b370]/60 underline-offset-[6px] transition hover:decoration-[#e8c987] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8c987]"
            >
              {MORE[lang] ?? MORE.fr}
            </a>
          </div>

          {/* Communauté */}
          <div className="mt-12 flex w-full items-center justify-center gap-7 border-t border-[#d6b370]/25 pt-6 lg:justify-start">
            <div className="flex items-center gap-3">
              <Instagram className="h-[18px] w-[18px] text-[#e8c987]" aria-hidden="true" />
              <div className="text-start">
                <div
                  className="text-[1.35rem] leading-none text-[#f6efe0]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
                >
                  200 000+
                </div>
                <div className="mt-1 text-[11px] tracking-wide text-[#f6efe0]/60">abonnés</div>
              </div>
            </div>

            <span className="h-8 w-px bg-[#d6b370]/25" aria-hidden="true" />

            <div className="flex items-center gap-3">
              <Facebook className="h-[18px] w-[18px] text-[#e8c987]" aria-hidden="true" />
              <div className="text-start">
                <div
                  className="text-[1.35rem] leading-none text-[#f6efe0]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
                >
                  100 000+
                </div>
                <div className="mt-1 text-[11px] tracking-wide text-[#f6efe0]/60">abonnés</div>
              </div>
            </div>
          </div>
        </div>

        {/* --- COLONNE DROITE (TÉLÉPHONE ET IMAGES) --- */}
        <div
          dir="ltr"
          className="relative mx-auto flex w-full max-w-[300px] justify-center pt-10 sm:max-w-[500px] lg:max-w-[560px] lg:pt-14"
        >
          {ORNAMENTS.map((orn, i) => (
            <div key={i} className={`pointer-events-none absolute z-10 ${orn.class}`}>
              <img
                src={orn.src}
                alt=""
                className="h-auto w-full object-contain opacity-95 drop-shadow-[0_8px_14px_rgba(0,0,0,.35)]"
              />
            </div>
          ))}

          <Phone />
        </div>
      </div>
    </section>
  );
}