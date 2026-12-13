import { Lock, Mail, User, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, CancelButton, Field, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useI18n } from "@/lib/i18n";

// ⚠️ Adresse de votre tableau de bord. Si la vôtre est différente
// (par exemple "/app"), changez uniquement cette ligne.
const DASHBOARD_PATH = "/dashboard";

export function RegisterPage() {
  const { t } = useI18n();
  const returnTo = safeReturnTo();
  // Sans destination précise, un nouveau compte arrive sur le tableau de bord
  const destination = !returnTo || returnTo === "/" ? DASHBOARD_PATH : returnTo;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(t("auth.mismatch"));
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || t("auth.regFailed"));
      window.location.href = destination;
    } catch (err) {
      setError(err.message || t("auth.regFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={UserPlus}
      label={t("register.label")}
      script={t("cta.script")}
      photo={2}
      title={t("register.title")}
      subtitle={t("register.subtitle")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <AuthLink to="/login" returnTo={returnTo}>
            {t("auth.login")}
          </AuthLink>
        </>
      }
    >
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="register-name"
          label={t("auth.name")}
          icon={User}
          autoComplete="name"
          placeholder={t("auth.namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={busy}
        />
        <Field
          id="register-email"
          label={t("auth.email")}
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={busy}
          required
        />
        <Field
          id="register-password"
          label={t("auth.password")}
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={busy}
          required
        />
        <Field
          id="register-confirm"
          label={t("auth.confirm")}
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          disabled={busy}
          required
        />
        <div className="space-y-3 pt-1">
          <SubmitButton busy={busy} busyLabel={t("auth.creating")}>
            {t("auth.create")}
          </SubmitButton>
          <CancelButton />
        </div>
      </form>
    </AuthLayout>
  );
}