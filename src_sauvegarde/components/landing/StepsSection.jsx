const STEPS = [
  {
    number: "01",
    title: "Choisissez un modèle",
    text: "Six faire-part dessinés avec soin. Vous partez d'une base élégante, jamais d'une page blanche.",
  },
  {
    number: "02",
    title: "Personnalisez chaque détail",
    text: "Couleurs, typographie, mise en page, textes et photo de couverture. L'aperçu se met à jour en direct.",
  },
  {
    number: "03",
    title: "Partagez votre lien",
    text: "Un lien unique à envoyer par WhatsApp, SMS ou e-mail. Vos invités renseignent leurs coordonnées.",
  },
  {
    number: "04",
    title: "Suivez les réponses",
    text: "Présents, absents, en attente : tout arrive dans votre tableau de bord, avec export et relances.",
  },
];

export default function StepsSection() {
  return (
    <section id="etapes" className="border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-xl">
          <p className="label-caps">Le parcours</p>
          <h2 className="mt-4 font-heading text-[clamp(1.9rem,1.2rem+2.4vw,2.9rem)] leading-tight">
            Quatre étapes, du premier croquis au dernier RSVP
          </h2>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.number} className="border-t border-border pt-5">
              <p className="font-display text-[13px] tracking-[0.2em] text-accent">{step.number}</p>
              <h3 className="mt-3 font-heading text-[22px] leading-snug">{step.title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}