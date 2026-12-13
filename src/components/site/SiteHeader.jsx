import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { LanguageSwitcher, useI18n } from "@/lib/i18n";

export default function SiteHeader() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <Link to="/" lang="fr" className="flex items-baseline gap-2">
          <span className="font-heading text-[26px] leading-none tracking-tight">Noces</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#etapes" className="label-caps transition-colors hover:text-foreground">
            {t("nav.how")}
          </a>
          <a href="#modeles" className="label-caps transition-colors hover:text-foreground">
            {t("nav.models")}
          </a>
          <a href="#fonctionnalites" className="label-caps transition-colors hover:text-foreground">
            {t("nav.features")}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {!isLoadingAuth && !isAuthenticated && (
            <button
              type="button"
              onClick={navigateToLogin}
              className="hidden px-3 py-2 text-[13px] tracking-wide text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              {t("nav.login")}
            </button>
          )}
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="hidden px-3 py-2 text-[13px] tracking-wide text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              {t("nav.space")}
            </Link>
          )}
          <Link
            to="/register"
            className="inline-flex h-9 items-center rounded-sm bg-accent px-3.5 text-[12px] uppercase tracking-[0.14em] text-accent-foreground transition-opacity hover:bg-accent/90 sm:px-4"
          >
            <span className="sm:hidden">{t("nav.ctaShort")}</span>
            <span className="hidden sm:inline">{t("nav.cta")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
