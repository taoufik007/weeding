import { Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, CancelButton, Field, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useI18n } from "@/lib/i18n";

// ⚠️ Adresse de votre tableau de bord. Si la vôtre est différente
// (par exemple "/app"), changez uniquement cette ligne.
const DASHBOARD_PATH = "/dashboard";

// The /login page. ?returnTo= (or the platform's ?from_url=) is where the visitor
// goes after signing in — the login gate and the MCP consent page send people here with it.
// Sans destination précise, le visiteur arrive sur le tableau de bord (et non sur l'accueil).
export function LoginPage() {
  const { t } = useI18n();
  const returnTo = safeReturnTo();
  const destination = !returnTo || returnTo === "/" ? DASHBOARD_PATH : returnTo;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || t("auth.invalid"));
      window.location.href = destination;
    } catch (err) {
      setError(err.message || t("auth.invalid"));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={LogIn}
      label={t("login.label")}
      script={t("login.script")}
      photo={0}
      title={t("login.title")}
      subtitle={t("login.subtitle")}
      footer={
        <>
          {t("auth.noAccount")}{" "}
          <AuthLink to="/register" returnTo={returnTo}>
            {t("auth.createOne")}
          </AuthLink>
        </>
      }
    >
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="login-email"
          label={t("auth.email")}
          icon={Mail}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          id="login-password"
          label={t("auth.password")}
          icon={Lock}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          action={
            <AuthLink
              to="/forgot-password"
              returnTo={returnTo}
              className="text-[12px] text-muted-foreground underline decoration-accent decoration-1 underline-offset-[5px] transition-opacity hover:opacity-70"
            >
              {t("auth.forgot")}
            </AuthLink>
          }
        />
        <div className="space-y-3 pt-1">
          <SubmitButton busy={busy} busyLabel={t("auth.loggingIn")}>
            {t("auth.login")}
          </SubmitButton>
          <CancelButton />
        </div>
      </form>
    </AuthLayout>
  );
}