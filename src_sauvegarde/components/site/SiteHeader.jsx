import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";

export default function SiteHeader() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="font-heading text-[26px] leading-none tracking-tight">Noces</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#etapes" className="label-caps transition-colors hover:text-foreground">
            Comment ça marche
          </a>
          <a href="#modeles" className="label-caps transition-colors hover:text-foreground">
            Modèles
          </a>
          <a href="#fonctionnalites" className="label-caps transition-colors hover:text-foreground">
            Fonctionnalités
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {!isLoadingAuth && !isAuthenticated && (
            <button
              type="button"
              onClick={navigateToLogin}
              className="hidden px-3 py-2 text-[13px] tracking-wide text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              Se connecter
            </button>
          )}
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="hidden px-3 py-2 text-[13px] tracking-wide text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              Mon espace
            </Link>
          )}
          <Link
            to="/register"
            className="inline-flex h-9 items-center rounded-sm bg-accent px-4 text-[12px] uppercase tracking-[0.14em] text-accent-foreground transition-opacity hover:bg-accent/90"
          >
            Créer mon faire-part
          </Link>
        </div>
      </div>
    </header>
  );
}