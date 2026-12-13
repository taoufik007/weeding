import { useI18n } from "@/lib/i18n";

const NUMBERS = ["01", "02", "03", "04"];

export default function StepsSection() {
  const { t } = useI18n();

  return (
    <section id="etapes" className="border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-xl">
          <p className="label-caps">{t("steps.label")}</p>
          <h2 className="mt-4 font-heading text-[clamp(1.9rem,1.2rem+2.4vw,2.9rem)] leading-tight">
            {t("steps.title")}
          </h2>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {NUMBERS.map((number, i) => (
            <div key={number} className="border-t border-border pt-5">
              <p className="font-display text-[13px] tracking-[0.2em] text-accent">{number}</p>
              <h3 className="mt-3 font-heading text-[22px] leading-snug">{t(`steps.${i + 1}.title`)}</h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {t(`steps.${i + 1}.text`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}