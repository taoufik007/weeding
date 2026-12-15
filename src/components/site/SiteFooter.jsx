import { Link } from "@tanstack/react-router";
import { Mail, MessageCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-xs">
            <Link to="/" lang="en" aria-label="The Unique Invite, accueil" className="inline-block">
              <img src="/img/the-unique-invite-logo.png" alt="The Unique Invite — Digital & Event Invitations" className="h-auto w-44 object-contain" />
            </Link>
            <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-[13px] sm:grid-cols-3 lg:grid-cols-4">
            <div className="space-y-3">
              <p className="label-caps">{t("footer.service")}</p>
              <a href="#etapes" className="block text-muted-foreground hover:text-foreground">
                {t("nav.how")}
              </a>
              <a href="#modeles" className="block text-muted-foreground hover:text-foreground">
                {t("nav.models")}
              </a>
              <a href="#fonctionnalites" className="block text-muted-foreground hover:text-foreground">
                {t("nav.features")}
              </a>
            </div>
            <div className="space-y-3">
              <p className="label-caps">{t("footer.space")}</p>
              <Link to="/dashboard" className="block text-muted-foreground hover:text-foreground">
                {t("footer.dashboard")}
              </Link>
              <Link to="/login" className="block text-muted-foreground hover:text-foreground">
                {t("nav.login")}
              </Link>
              <Link to="/register" className="block text-muted-foreground hover:text-foreground">
                {t("footer.register")}
              </Link>
            </div>
            <div className="space-y-3">
              <p className="label-caps">{t("footer.good")}</p>
              <p className="text-muted-foreground">{t("footer.digital")}</p>
              <p className="text-muted-foreground">{t("footer.postal")}</p>
              <p className="text-muted-foreground">{t("footer.csv")}</p>
            </div>
            <div className="min-w-0 space-y-3">
              <p className="label-caps">{t("footer.contact")}</p>
              <a href="https://wa.me/212638508853" target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-muted-foreground transition-colors hover:text-foreground">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>+212 638 508 853</span>
              </a>
              <a href="mailto:team@theuniqueinvite.com" className="inline-flex min-w-0 items-start gap-2 text-muted-foreground transition-colors hover:text-foreground">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-all">team@theuniqueinvite.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} The Unique Invite</p>
          <p>{t("footer.made")}</p>
        </div>
      </div>
    </footer>
  );
}