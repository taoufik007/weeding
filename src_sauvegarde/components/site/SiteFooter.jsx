import { Link } from "@tanstack/react-router";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-xs">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-2xl leading-none">Noces</span>
              <span className="h-1 w-1 rounded-full bg-accent" />
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">
              Faire-part de mariage, collecte des coordonnées et suivi des réponses. Vos données
              d'invités restent privées et accessibles uniquement à vous.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-[13px] sm:grid-cols-3">
            <div className="space-y-3">
              <p className="label-caps">Le service</p>
              <a href="#etapes" className="block text-muted-foreground hover:text-foreground">
                Comment ça marche
              </a>
              <a href="#modeles" className="block text-muted-foreground hover:text-foreground">
                Modèles
              </a>
              <a href="#fonctionnalites" className="block text-muted-foreground hover:text-foreground">
                Fonctionnalités
              </a>
            </div>
            <div className="space-y-3">
              <p className="label-caps">Votre espace</p>
              <Link to="/dashboard" className="block text-muted-foreground hover:text-foreground">
                Tableau de bord
              </Link>
              <Link to="/login" className="block text-muted-foreground hover:text-foreground">
                Se connecter
              </Link>
              <Link to="/register" className="block text-muted-foreground hover:text-foreground">
                Créer un compte
              </Link>
            </div>
            <div className="space-y-3">
              <p className="label-caps">Bon à savoir</p>
              <p className="text-muted-foreground">Faire-part numérique inclus</p>
              <p className="text-muted-foreground">Option courrier</p>
              <p className="text-muted-foreground">Export CSV</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Noces</p>
          <p>Fait à Paris, pour les mariages d'ici et d'ailleurs.</p>
        </div>
      </div>
    </footer>
  );
}