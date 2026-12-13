import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { returnToSearch } from "@/lib/authReturnTo";
import { useI18n } from "@/lib/i18n";

// Small pieces the auth pages share.

export function AuthError({ children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="mb-5 rounded-sm border border-destructive/30 bg-destructive/10 p-3 text-[13.5px] leading-relaxed text-destructive"
    >
      {children}
    </div>
  );
}

// Bouton principal : même style que « Créer mon faire-part » de l'accueil
export function SubmitButton({ busy, busyLabel, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="au-button relative inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-sm bg-foreground px-6 text-[12px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      <span className="relative z-10 inline-flex items-center">
        {busy ? (
          <>
            <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
            {busyLabel}
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}

// Bouton secondaire : annule et ramène à l'accueil
export function CancelButton({ to = "/" }) {
  const { t } = useI18n();
  return (
    <Link
      to={to}
      className="inline-flex h-12 w-full items-center justify-center rounded-sm border border-border bg-transparent px-6 text-[12px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
    >
      {t("auth.cancel")}
    </Link>
  );
}

export function OrDivider() {
  const { t } = useI18n();
  return (
    <div className="relative mb-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-card px-3 text-muted-foreground">{t("auth.or")}</span>
      </div>
    </div>
  );
}

// A link between auth screens that carries the way back (?returnTo=) along.
export function AuthLink({
  to,
  returnTo,
  className = "font-medium text-foreground underline decoration-accent decoration-1 underline-offset-[5px] transition-opacity hover:opacity-70",
  children,
}) {
  return (
    <Link to={to} search={returnToSearch(returnTo)} className={className}>
      {children}
    </Link>
  );
}

// Champ de formulaire : libellé, icône et saisie, avec un côté « début » qui
// s'adapte au sens de lecture (gauche en français / anglais, droite en arabe).
export function Field({ id, label, icon: Icon, action, ...inputProps }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label
          htmlFor={id}
          className="text-[11.5px] font-normal uppercase tracking-[0.14em] text-muted-foreground"
        >
          {label}
        </Label>
        {action}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
        <Input
          id={id}
          className="h-12 rounded-sm border-border bg-background ps-10 text-[14.5px]"
          {...inputProps}
        />
      </div>
    </div>
  );
}