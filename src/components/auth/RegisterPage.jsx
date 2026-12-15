import { ArrowLeft, ArrowRight, Check, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, CancelButton, Field, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { useI18n } from "@/lib/i18n";
import { REGISTRATION_MODELS, REGISTRATION_PACKAGES } from "@/lib/registration-catalog";
import PhoneInput from "@/components/forms/PhoneInput";

const EMPTY_FORM = { firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "" };

async function postJson(path, data) {
  const response = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "La demande n'a pas abouti.");
  return result;
}

function ModelPreview({ model }) {
  const previewRef = useRef(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return;
    const resize = () => setScale(element.clientWidth / 390);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [previewRef]);

  return (
    <div ref={previewRef} className="relative mx-auto aspect-[390/844] w-full max-w-[220px] overflow-hidden rounded-2xl border border-[#b8975a]/45 bg-[#f3ead8] shadow-lg">
      {scale > 0 && (
        <iframe
          key={model.id}
          src={model.src}
          title={`Aperçu du modèle ${model.name}`}
          loading="lazy"
          tabIndex={0}
          scrolling="auto"
          allow="autoplay; fullscreen"
          className="absolute left-0 top-0 border-0"
          style={{ width: 390, height: 844, transform: `scale(${scale})`, transformOrigin: "top left" }}
        />
      )}
      <div className="pointer-events-none absolute inset-0 z-10 grid grid-cols-2 grid-rows-3 place-items-center overflow-hidden py-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <img
            key={index}
            src="/img/the-unique-invite-logo.png"
            alt=""
            className="h-auto w-[88%] max-w-[155px] opacity-[0.18]"
            style={{ transform: `rotate(${index % 2 === 0 ? -8 : 8}deg)` }}
          />
        ))}
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { t } = useI18n();
  const returnTo = safeReturnTo();
  const [packageKey, setPackageKey] = useState(REGISTRATION_PACKAGES[0].key);
  const [form, setForm] = useState(EMPTY_FORM);
  const [stage, setStage] = useState("details");
  const [verificationMethod, setVerificationMethod] = useState("email");
  const [challengeId, setChallengeId] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [code, setCode] = useState("");
  const [modelId, setModelId] = useState(REGISTRATION_MODELS[0].id);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selectedPackage = REGISTRATION_PACKAGES.find((item) => item.key === packageKey) || REGISTRATION_PACKAGES[0];
  const selectedModel = REGISTRATION_MODELS.find((item) => item.id === modelId) || REGISTRATION_MODELS[0];

  useEffect(() => {
    const requestedPackage = new URLSearchParams(window.location.search).get("package");
    if (REGISTRATION_PACKAGES.some((item) => item.key === requestedPackage)) setPackageKey(requestedPackage);
  }, []);

  const updateForm = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function startRegistration(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError(t("auth.mismatch"));
      return;
    }
    setBusy(true);
    try {
      const result = await postJson("/api/auth/registration/start", {
        ...form,
        packageKey,
        verificationMethod: "email",
      });
      setChallengeId(result.challengeId);
      setStage("verify");
    } catch (err) {
      setError(err.message || "Impossible d'envoyer le code de vérification.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyRegistration(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await postJson("/api/auth/registration/verify", { challengeId, code });
      setVerificationToken(result.verificationToken);
      setForm((current) => ({ ...current, password: "", confirmPassword: "" }));
      setStage("model");
    } catch (err) {
      setError(err.message || "Code invalide ou expiré.");
    } finally {
      setBusy(false);
    }
  }

  async function completeRegistration() {
    setError("");
    setBusy(true);
    try {
      await postJson("/api/auth/registration/complete", { challengeId, verificationToken, modelId });
      setStage("done");
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer votre demande.");
    } finally {
      setBusy(false);
    }
  }

  const step = stage === "details" ? 1 : stage === "verify" ? 2 : stage === "model" ? 3 : 4;
  const title = stage === "details" ? "Créez votre compte" : stage === "verify" ? "Vérifiez votre contact" : stage === "model" ? "Choisissez votre modèle" : stage === "review" ? "Vérifiez votre demande" : "Demande enregistrée";
  const subtitle = stage === "done"
    ? "Votre demande est en attente de validation par notre équipe."
    : stage === "verify"
      ? `Nous avons envoyé un code à ${verificationMethod === "email" ? form.email : form.phone}.`
      : stage === "model"
        ? "Parcourez vos invitations et choisissez celle qui vous correspond."
        : stage === "review"
          ? "Vérifiez votre formule, vos coordonnées et le modèle choisi avant confirmation."
          : "Choisissez votre formule et renseignez vos coordonnées pour continuer.";

  return (
    <AuthLayout
      icon={UserPlus}
      label={stage === "done" ? "Votre réservation" : `Étape ${step} sur 4`}
      script={t("cta.script")}
      photo={2}
      title={title}
      subtitle={subtitle}
      footer={
        stage === "done" ? null : (
          <>
            {t("auth.haveAccount")} {" "}
            <AuthLink to="/login" returnTo={returnTo}>{t("auth.login")}</AuthLink>
          </>
        )
      }
    >
      <AuthError>{error}</AuthError>
      {stage === "details" && (
        <form onSubmit={startRegistration} className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Formule choisie</legend>
            <div className="grid grid-cols-3 border-y border-border">
              {REGISTRATION_PACKAGES.map((item) => (
                <button key={item.key} type="button" aria-pressed={packageKey === item.key} onClick={() => setPackageKey(item.key)} className={`min-w-0 px-1 py-3 text-center transition-colors ${packageKey === item.key ? "border-b-2 border-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  <span className="block text-[12px] font-medium">{item.name}</span>
                  <span className="mt-1 block text-[11px]">{item.priceMad.toLocaleString("fr-FR")} DH</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-muted-foreground">Accès pendant {selectedPackage.durationMonths} mois.</p>
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <Field id="register-first-name" label="Prénom" icon={User} autoComplete="given-name" value={form.firstName} onChange={updateForm("firstName")} disabled={busy} required />
            <Field id="register-last-name" label="Nom" icon={User} autoComplete="family-name" value={form.lastName} onChange={updateForm("lastName")} disabled={busy} required />
          </div>
          <Field id="register-email" label={t("auth.email")} icon={Mail} type="email" autoComplete="email" placeholder={t("auth.emailPlaceholder")} value={form.email} onChange={updateForm("email")} disabled={busy} required />
          <div className="space-y-1.5">
            <label htmlFor="register-phone" className="flex items-center gap-2 text-[12px] font-medium"><Phone className="h-3.5 w-3.5" />Numéro de téléphone</label>
            <PhoneInput id="register-phone" value={form.phone} onChange={(phone) => setForm((current) => ({ ...current, phone }))} disabled={busy} required />
          </div>
          <Field id="register-password" label={t("auth.password")} icon={Lock} type="password" autoComplete="new-password" placeholder="8 caractères minimum" value={form.password} onChange={updateForm("password")} disabled={busy} minLength={8} required />
          <Field id="register-confirm" label="Confirmer le mot de passe" icon={Lock} type="password" autoComplete="new-password" placeholder="Répétez le mot de passe" value={form.confirmPassword} onChange={updateForm("confirmPassword")} disabled={busy} minLength={8} required />

          <div className="rounded-sm border border-[#b8975a]/35 bg-[#b8975a]/5 px-3 py-3 text-[12px] leading-relaxed text-muted-foreground">
            <Mail className="mr-2 inline h-4 w-4 text-[#99573a]" aria-hidden="true" />Le code de vérification sera envoyé par e-mail.
          </div>

          <div className="space-y-3 pt-1">
            <SubmitButton busy={busy} busyLabel="Envoi du code…">Envoyer le code</SubmitButton>
            <CancelButton />
          </div>
        </form>
      )}

      {stage === "verify" && (
        <form onSubmit={verifyRegistration} className="space-y-5">
          <p className="text-[13px] leading-relaxed text-muted-foreground">Saisissez le code à 6 chiffres reçu par {verificationMethod === "email" ? "e-mail" : "WhatsApp"}. Il expire après 10 minutes.</p>
          <Field id="register-code" label="Code de vérification" icon={Lock} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="000000" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} disabled={busy} required />
          <div className="space-y-3">
            <SubmitButton busy={busy} busyLabel="Vérification…">Vérifier et continuer</SubmitButton>
            <button type="button" onClick={() => { setError(""); setStage("details"); }} className="inline-flex h-11 w-full items-center justify-center gap-2 text-[12px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Modifier mes coordonnées</button>
          </div>
        </form>
      )}

      {stage === "model" && (
        <div className="space-y-5">
          <ModelPreview key={selectedModel.id} model={selectedModel} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {REGISTRATION_MODELS.map((model) => (
              <button key={model.id} type="button" aria-pressed={modelId === model.id} onClick={() => setModelId(model.id)} className={`min-h-10 rounded-sm border px-2 py-2 text-[11px] leading-tight transition-colors ${modelId === model.id ? "border-[#99573a] bg-[#99573a]/10 text-[#6a1f23]" : "border-border text-muted-foreground hover:border-foreground/30"}`}>
                {model.name}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            <button type="button" onClick={() => setStage("review")} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-foreground px-6 text-[12px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90">Voir le récapitulatif <ArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => setStage("verify")} className="inline-flex h-11 w-full items-center justify-center gap-2 text-[12px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Retour au code</button>
          </div>
        </div>
      )}

      {stage === "review" && (
        <div className="space-y-5">
          <dl className="divide-y divide-border border-y border-border text-[13px]">
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Formule</dt><dd className="text-right font-medium">{selectedPackage.name} · {selectedPackage.priceMad.toLocaleString("fr-FR")} DH</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Durée</dt><dd className="text-right">{selectedPackage.durationMonths} mois</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Modèle</dt><dd className="text-right">{selectedModel.name}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Nom</dt><dd className="text-right">{form.firstName} {form.lastName}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">E-mail</dt><dd className="break-all text-right">{form.email}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted-foreground">Téléphone</dt><dd className="text-right">{form.phone}</dd></div>
          </dl>
          <p className="text-[12px] leading-relaxed text-muted-foreground">Aucun paiement n’est effectué ici. Votre demande sera enregistrée pour validation par l’équipe.</p>
          <div className="space-y-3">
            <button type="button" disabled={busy} onClick={completeRegistration} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-foreground px-6 text-[12px] font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-60">{busy ? "Enregistrement…" : "Confirmer ma demande"}<Check className="h-4 w-4" /></button>
            <button type="button" onClick={() => setStage("model")} className="inline-flex h-11 w-full items-center justify-center gap-2 text-[12px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Modifier le modèle</button>
          </div>
        </div>
      )}

      {stage === "done" && (
        <div className="space-y-4 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#b8975a]/60 text-[#99573a]"><Check className="h-6 w-6" /></span>
          <p className="font-medium">Merci {form.firstName}, votre demande a bien été enregistrée.</p>
          <p className="text-[13px] leading-relaxed text-muted-foreground">Notre service client vous contactera au {form.phone} dans les 30 minutes pour valider votre accès au pack {selectedPackage.name}. Vous pourrez ensuite vous connecter.</p>
          <p className="text-[12px] text-muted-foreground">Modèle choisi : {selectedModel.name}</p>
          <AuthLink to="/login" returnTo={returnTo}>Accéder à la connexion</AuthLink>
        </div>
      )}
    </AuthLayout>
  );
}