import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { LanguageSwitcher, useI18n } from "@/lib/i18n";

export default function SiteHeader() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const { t } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Définition des couleurs
  const menuColor = isScrolled ? "#173a2d" : "#e6ab2c"; // Vert si blanc, Or si vert
  const menuHover = isScrolled ? "#000000" : "#f6efe0"; // Noir si blanc, Ivoire si vert

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "border-b border-border/70 bg-background/95 backdrop-blur-md shadow-sm"
          : "border-transparent bg-[#173a2d]"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-start gap-3 px-5 sm:px-8 lg:px-10">
        
        {/* 1. LOGO */}
        <Link to="/" lang="en" aria-label="The Unique Invite, accueil" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#d6b370]/60 bg-[#fbf6e8] p-0.5 shadow-sm sm:h-14 sm:w-14">
          <img src="/favicon.png" alt="" className="h-full w-full object-contain" />
        </Link>

        {/* 2. MENU CENTRAL */}
        <nav className="hidden shrink-0 items-center gap-6 transition-colors xl:ml-5 xl:flex">
          <a 
            href="#etapes" 
            className="label-caps whitespace-nowrap transition-colors hover:opacity-70"
            style={{ color: menuColor }}
          >
            {t("nav.how")}
          </a>
          <a 
            href="#modeles" 
            className="label-caps whitespace-nowrap transition-colors hover:opacity-70"
            style={{ color: menuColor }}
          >
            {t("nav.models")}
          </a>
          <a 
            href="#fonctionnalites" 
            className="label-caps whitespace-nowrap transition-colors hover:opacity-70"
            style={{ color: menuColor }}
          >
            {t("nav.features")}
          </a>
        </nav>

        {/* 3. ACTIONS */}
        <div className="ml-auto flex items-center gap-2">
          
          {/* On force la couleur du LanguageSwitcher via un div parent avec style */}
          <div 
            className="transition-colors [&_*]:transition-colors"
            style={{ color: menuColor, borderColor: menuColor }}
          >
            <LanguageSwitcher />
          </div>

          {/* Bouton Connexion */}
          {!isLoadingAuth && !isAuthenticated && (
            <button
              type="button"
              onClick={navigateToLogin}
              className="hidden px-3 py-2 text-[13px] tracking-wide transition-colors hover:opacity-70 sm:block"
              style={{ color: menuColor }}
            >
              {t("nav.login")}
            </button>
          )}
          
          {/* Bouton Espace */}
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="hidden px-3 py-2 text-[13px] tracking-wide transition-colors hover:opacity-70 sm:block"
              style={{ color: menuColor }}
            >
              {t("nav.space")}
            </Link>
          )}

          {/* Bouton Créer (Reste toujours Marron avec texte blanc) */}
          <Link
            to="/register"
            className="inline-flex h-9 items-center rounded-sm bg-accent px-3.5 text-[12px] uppercase tracking-[0.14em] text-white transition-opacity hover:bg-accent/90 sm:px-4"
          >
            <span className="sm:hidden">{t("nav.ctaShort")}</span>
            <span className="hidden sm:inline">{t("nav.cta")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}