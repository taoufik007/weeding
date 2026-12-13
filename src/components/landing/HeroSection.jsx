import { Fragment } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useI18n } from "@/lib/i18n";

const PHOTOS = [
  {
    src: "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/97930a35f_generated_image.png",
    alt: "hero.alt1",
  },
  {
    src: "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/eb4f4475a_generated_image.png",
    alt: "hero.alt2",
  },
  {
    src: "https://media.base44.com/images/public/6afb15d0c88268e5c6aedbda/e28ebca2f_generated_image.png",
    alt: "hero.alt3",
  },
];

// Titre qui apparaît lettre par lettre (français, anglais).
// En arabe : mot par mot, car les lettres doivent rester liées entre elles.
// Chaque mot reste d'un seul bloc : jamais coupé en fin de ligne.
function RippleTitle({ text, wordByWord }) {
  let index = 0;
  return text.split(" ").map((word, w) => {
    if (wordByWord) {
      return (
        <Fragment key={w}>
          {w > 0 && " "}
          <span className="hero-letter" style={{ animationDelay: `${w * 0.18}s` }}>
            {word}
          </span>
        </Fragment>
      );
    }
    return (
      <Fragment key={w}>
        {w > 0 && " "}
        <span className="inline-block whitespace-nowrap">
          {word.split("").map((char, i) => {
            const delay = { animationDelay: `${index * 0.09}s` };
            index += 1;
            return (
              <span key={i} className="hero-letter" style={delay}>
                {char}
              </span>
            );
          })}
        </span>
      </Fragment>
    );
  });
}

export default function HeroSection() {
  const { t, lang } = useI18n();

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <p className="label-caps hero-reveal">{t("hero.label")}</p>

          <h1 className="hero-reveal mt-6 max-w-3xl font-heading text-[clamp(2.5rem,1.4rem+4.2vw,4.4rem)] font-normal leading-[1.06] tracking-[-0.01em] text-foreground [animation-delay:0.05s]">
            <RippleTitle key={lang} text={t("hero.title")} wordByWord={lang === "ar"} />
          </h1>

          <p className="hero-reveal mt-7 max-w-md text-[15.5px] leading-relaxed text-muted-foreground [animation-delay:0.18s]">
            {t("hero.text")}
          </p>

          <Link
            to="/register"
            className="hero-reveal group mt-9 inline-flex h-11 items-stretch overflow-hidden rounded-sm border border-accent bg-accent text-accent-foreground transition-colors [animation-delay:0.3s] hover:border-accent hover:bg-accent/90"
          >
            <span className="inline-flex items-center px-5 text-[12px] font-medium uppercase tracking-[0.16em]">
              {t("hero.cta")}
            </span>
            <span className="w-px self-stretch bg-current opacity-40" aria-hidden="true" />
            {/* la flèche est retournée en arabe */}
            <span
              className="inline-flex w-11 items-center justify-center"
              style={{ transform: lang === "ar" ? "scaleX(-1)" : undefined }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 17.4 17.4"
                fill="none"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path
                  d="M2.1 8.7h13.2M9.9 2.9l5.4 5.8-5.4 5.8"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </Link>
        </div>

        <div className="mt-14 grid h-[clamp(200px,32vw,380px)] grid-cols-3 gap-2.5 overflow-hidden sm:gap-4">
          {PHOTOS.map((photo, i) => (
            <div
              key={photo.src}
              className={i === 1 ? "translate-y-[clamp(0px,4vw,64px)]" : undefined}
            >
              <figure className="hero-reveal relative m-0 h-[calc(100%+110px)] overflow-hidden rounded-t-xl bg-secondary [animation-delay:calc(0.42s+var(--d))]" style={{ "--d": `${i * 0.12}s` }}>
                <Image
                  src={photo.src}
                  alt={t(photo.alt)}
                  fittingType="fill"
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                />
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
