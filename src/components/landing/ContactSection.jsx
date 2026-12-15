import { useState } from "react";
import { Send, Check, AlertCircle, MessageCircle } from "lucide-react";

const DEFAULT_MESSAGE =
  "Bonjour, je souhaite avoir plus d'informations sur vos faire-part de mariage digitaux et vos formules. Merci de me recontacter.";

const EMPTY = { name: "", email: "", phone: "", message: DEFAULT_MESSAGE };

const FIELDS = [
  { key: "name", label: "Nom et prénom", type: "text", placeholder: "Votre nom", auto: "name" },
  { key: "email", label: "E-mail", type: "email", placeholder: "vous@exemple.com", auto: "email" },
  { key: "phone", label: "Téléphone", type: "tel", placeholder: "+33 6 12 34 56 78", auto: "tel" },
];

const LINE =
  "w-full border-0 border-b border-[#a8894f]/40 bg-transparent py-2 text-[15px] text-[#173a2d] placeholder:text-[#173a2d]/35 outline-none transition-colors focus:border-[#173a2d] focus-visible:bg-[#a8894f]/10";

export default function ContactSection() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  const update = (key) => (e) => {
    setStatus((s) => (s === "sent" ? "idle" : s)); // l'enveloppe se rouvre
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (Object.values(form).some((v) => !v.trim())) {
      setStatus("error");
      setError("Merci de remplir tous les champs.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("send");
      setStatus("sent");
      setForm(EMPTY);
    } catch {
      setStatus("error");
      setError("L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez.");
    }
  };

  return (
    <section id="contact" className="bg-[#f9f7f2] px-5 py-16 text-[#173a2d]">
      <style>{CSS}</style>

      <h2 className="text-center font-heading text-[clamp(1.8rem,1.4rem+1.4vw,2.5rem)] italic leading-tight">
        Envoyez-nous une carte
      </h2>

      {/* Carte postale */}
      <form onSubmit={onSubmit} className="ct-card mx-auto mt-8 w-full max-w-3xl">
        <div className="grid gap-6 bg-[#fffdf8] p-6 sm:grid-cols-[1.1fr_1fr] sm:gap-0 sm:p-8">
          <div className="flex flex-col sm:border-r sm:border-[#a8894f]/40 sm:pr-7">
            <label htmlFor="ct-message" className="ct-script text-[30px] leading-none text-[#96763c]">Chère équipe,</label>
            <textarea id="ct-message" rows={6} required value={form.message} onChange={update("message")} className="ct-paper mt-3 w-full flex-1 resize-none bg-transparent text-[15px] outline-none focus-visible:bg-[#a8894f]/10" />
          </div>

          <div className="sm:pl-7">
            <div className="relative flex h-32 justify-end" aria-hidden="true">
              <img src="/img/the-unique-invite-logo.png" alt="" className="ct-logo" />
              {status === "sent" && <div className="ct-mark">Envoyé<br />avec amour</div>}
            </div>

            {FIELDS.map((f) => (
              <div key={f.key} className="mt-2">
                <label htmlFor={`ct-${f.key}`} className="sr-only">{f.label}</label>
                <input id={`ct-${f.key}`} type={f.type} autoComplete={f.auto} required value={form[f.key]} onChange={update(f.key)} placeholder={f.label} className={LINE} />
              </div>
            ))}

            <button type="submit" disabled={status === "sending"} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#99573a] text-[13px] tracking-[0.14em] text-white transition hover:bg-[#173a2d] disabled:opacity-60">
              {status === "sending" ? "Envoi…" : "Poster ma carte"}
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      <p role="status" className="mt-5 flex min-h-6 items-center justify-center gap-2 text-center text-[14px]">
        {status === "sent" && (<><Check className="h-4 w-4 shrink-0" /> Carte envoyée, nous vous répondons vite.</>)}
        {status === "error" && (<><AlertCircle className="h-4 w-4 shrink-0" /> {error}</>)}
      </p>

      <a
        className="ct-whatsapp"
        href="https://wa.me/212638508853?text=Bonjour%2C%20je%20souhaite%20avoir%20plus%20d%27informations%20sur%20vos%20faire-part%20de%20mariage%20digitaux."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Nous contacter sur WhatsApp"
      >
        <span className="ct-whatsapp-halo" aria-hidden="true" />
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
        <span>WhatsApp</span>
        <span className="ct-whatsapp-spark" aria-hidden="true">✦</span>
      </a>
    </section>
  );
}

const CSS = `
.ct-script { font-family: "Pinyon Script", "Great Vibes", cursive; }
.ct-card { padding: 9px; border-radius: 6px; transform: rotate(-1deg); transition: transform .4s; box-shadow: 0 22px 40px -18px rgba(23,58,45,.35);
  background: repeating-linear-gradient(135deg, #173a2d 0 14px, #f4ead3 14px 22px, #a8894f 22px 36px, #f4ead3 36px 44px); }
.ct-card:focus-within { transform: none; }
.ct-paper { min-height: 168px; line-height: 28px; background-image: repeating-linear-gradient(transparent 0 27px, rgba(168,137,79,.28) 27px 28px); background-attachment: local; }
.ct-logo { width: 128px; height: 128px; object-fit: contain; }
.ct-mark { position: absolute; left: 0; top: 14px; width: 92px; height: 92px; display: grid; place-content: center; text-align: center; font-size: 11px; letter-spacing: .08em; line-height: 1.5; color: #173a2d;
  border: 2px solid #173a2d; border-radius: 50%; box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px #173a2d; transform: rotate(-14deg); animation: ct-post .4s ease-out both; }
.ct-whatsapp { position: fixed; z-index: 50; right: max(20px, env(safe-area-inset-right)); bottom: max(20px, env(safe-area-inset-bottom)); display: inline-flex; align-items: center; gap: 9px; padding: 14px 18px; border: 1px solid rgba(232,201,135,.75); border-radius: 999px; background: #173a2d; color: #fffdf8; font-size: 14px; font-weight: 600; letter-spacing: .02em; text-decoration: none; box-shadow: 0 8px 24px rgba(23,58,45,.28), inset 0 0 0 3px rgba(255,253,248,.08); transition: transform .25s ease, background .25s ease, box-shadow .25s ease; animation: ct-wa-float 4s ease-in-out infinite; }
.ct-whatsapp:hover { transform: translateY(-3px); background: #23513f; box-shadow: 0 12px 28px rgba(23,58,45,.35), inset 0 0 0 3px rgba(255,253,248,.08); }
.ct-whatsapp:focus-visible { outline: 3px solid #a8894f; outline-offset: 4px; }
.ct-whatsapp-halo { position: absolute; inset: -5px; z-index: -1; border: 1px solid rgba(168,137,79,.65); border-radius: inherit; animation: ct-wa-pulse 2.8s ease-out infinite; }
.ct-whatsapp-spark { position: absolute; top: -8px; right: -4px; color: #e8c987; font-size: 16px; animation: ct-wa-twinkle 2s ease-in-out infinite; }
@keyframes ct-wa-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -4px; } }
@keyframes ct-wa-pulse { 0% { transform: scale(.96); opacity: .8; } 100% { transform: scale(1.14); opacity: 0; } }
@keyframes ct-wa-twinkle { 0%, 100% { opacity: .55; transform: scale(.85) rotate(0); } 50% { opacity: 1; transform: scale(1.15) rotate(18deg); } }
@keyframes ct-post { from { transform: scale(2) rotate(10deg); opacity: 0; } to { transform: rotate(-14deg); opacity: .85; } }
@media (prefers-reduced-motion: reduce) { .ct-card, .ct-whatsapp { transition: none; animation: none; } .ct-mark, .ct-whatsapp-halo, .ct-whatsapp-spark { animation: none; } }
`;