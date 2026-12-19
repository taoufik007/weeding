import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatShortDate } from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import CountryInput from "@/components/forms/CountryInput";
import PhoneInput from "@/components/forms/PhoneInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function responseToken(slug, form, matchedGuestId) {
  if (matchedGuestId) return matchedGuestId;
  const identity = [form.full_name, form.email, form.phone].map((value) => String(value || "").trim().toLowerCase()).join("|");
  let hash = 2166136261;
  for (let index = 0; index < identity.length; index += 1) {
    hash = Math.imul(hash ^ identity.charCodeAt(index), 16777619);
  }
  const key = `unique-invite:rsvp:${slug}:${(hash >>> 0).toString(36)}`;
  try {
    let token = localStorage.getItem(key);
    if (!token) {
      token = crypto.randomUUID();
      localStorage.setItem(key, token);
    }
    return token;
  } catch {
    return crypto.randomUUID();
  }
}

export default function RsvpForm({ wedding, slug, onSubmitted, variant }) {
  const plain = variant === "plain";
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    address_line: "",
    postal_code: "",
    city: "",
    country: "France",
    status: "confirmed",
    party_size: 1,
    message: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const manualEditing = useRef(false);
  const matchedGuestId = useRef(null);
  const matchedGuestName = useRef("");

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      if (manualEditing.current) return;
      if (!form.full_name.trim() || !form.phone.trim()) return;
      const params = new URLSearchParams();
      params.set("full_name", form.full_name.trim());
      params.set("phone", form.phone.trim());
      try {
        const result = await apiRequest(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp/lookup?${params.toString()}`);
        if (!result.guest) return;
        matchedGuestId.current = result.guest.id || null;
        matchedGuestName.current = String(result.guest.full_name || "").trim();
        setForm((current) => ({
          ...current,
          full_name: result.guest.full_name || current.full_name,
          email: result.guest.email || current.email,
          phone: result.guest.phone || current.phone,
          address_line: result.guest.address_line || current.address_line,
          postal_code: result.guest.postal_code || current.postal_code,
          city: result.guest.city || current.city,
          country: result.guest.country || current.country,
          status: result.guest.status === "declined" ? "declined" : result.guest.status === "confirmed" ? "confirmed" : current.status,
          party_size: result.guest.party_size || current.party_size,
          message: result.guest.message || current.message,
        }));
      } catch {
        // La saisie reste utilisable si la recherche préventive échoue.
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [form.full_name, form.email, form.phone, slug]);

  const set = (key) => (event) => {
    manualEditing.current = true;
    if (key === "full_name" && matchedGuestName.current) {
      if (String(event.target.value).trim().toLowerCase() !== matchedGuestName.current.trim().toLowerCase()) {
        matchedGuestId.current = null;
      }
    }
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim()) {
      setError("Merci d'indiquer votre nom complet.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Merci d'indiquer votre numéro de téléphone.");
      return;
    }
    if (!form.status) {
      setError("Merci d'indiquer si vous serez présent(e).");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const result = await apiRequest(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
        method: "POST",
        body: {
          ...form,
          response_token: responseToken(slug, form, matchedGuestId.current),
          party_size: form.status === "confirmed" ? Number(form.party_size) || 1 : 1,
        },
      });
      onSubmitted(result.guest);
    } catch {
      setError("L'envoi a échoué. Merci de réessayer dans un instant.");
    } finally {
      setSubmitting(false);
    }
  };

  const postal = wedding.send_mode === "postal" || wedding.send_mode === "both";

  return (
    <form
      onSubmit={submit}
      className={cn(
        "space-y-5",
        plain ? "luxe-form" : "rounded-sm border border-border bg-card p-6 text-foreground",
      )}
    >
      {!plain && (
        <div>
          <p className="label-caps">Votre réponse</p>
          <h2 className="mt-2 font-heading text-[26px] leading-tight">
            Dites-nous si vous serez des nôtres
          </h2>
          {wedding.rsvp_deadline && (
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Réponse souhaitée avant le {formatShortDate(wedding.rsvp_deadline)}.
            </p>
          )}
        </div>
      )}

      <div>
        <Label>Serez-vous des nôtres ?</Label>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {[
            { id: "confirmed", label: "Oui, avec plaisir" },
            { id: "declined", label: "Non, avec regret" },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setForm((current) => ({ ...current, status: option.id }))}
              className={cn(
                "rounded-sm border px-3 py-2.5 text-[13px] transition-colors",
                form.status === option.id
                  ? "border-foreground bg-secondary/60"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rsvp_name">Nom complet</Label>
        <Input id="rsvp_name" value={form.full_name} onChange={set("full_name")} placeholder="Léa Martin" />
      </div>

      <div className="grid gap-3 grid-cols-1">
        <div className="space-y-1.5">
          <Label htmlFor="rsvp_phone">Numéro de téléphone</Label>
          <PhoneInput id="rsvp_phone" value={form.phone} onChange={(phone) => { manualEditing.current = true; setForm((current) => ({ ...current, phone })) }} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rsvp_email">Adresse mail</Label>
          <Input id="rsvp_email" type="email" value={form.email} onChange={set("email")} />
        </div>
      </div>

      {form.status === "confirmed" && (
        <div className="space-y-1.5">
          <Label>Nombre de convives</Label>
          <Select
            value={String(form.party_size)}
            onValueChange={(value) => setForm((current) => ({ ...current, party_size: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count} {count === 1 ? "personne" : "personnes"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="grid grid-cols-3 gap-2">
          <Input value={form.postal_code} onChange={set("postal_code")} placeholder="Code postal" />
          <Input className="col-span-2" value={form.city} onChange={set("city")} placeholder="Ville" />
        </div>
        <CountryInput id="rsvp_country" value={form.country} onChange={(country) => { manualEditing.current = true; setForm((current) => ({ ...current, country })) }} />
        <p className="pt-1 text-[11.5px] leading-relaxed text-muted-foreground">
          {postal
            ? "Votre adresse nous permet de vous envoyer le faire-part par courrier, où que vous viviez."
            : "Facultative : elle nous aide simplement à garder contact."}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rsvp_message">Un mot pour les mariés</Label>
        <Textarea
          id="rsvp_message"
          rows={3}
          value={form.message}
          onChange={set("message")}
          placeholder="Optionnel"
        />
      </div>

      {error && <p className="text-[12.5px] text-destructive">{error}</p>}

      {plain ? (
        <button type="submit" disabled={submitting} className="luxe-btn w-full">
          {submitting ? "Envoi…" : "Sceller ma réponse"}
        </button>
      ) : (
        <Button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-sm text-[12px] uppercase tracking-[0.16em]"
        >
          {submitting ? "Envoi…" : "Envoyer ma réponse"}
        </Button>
      )}
    </form>
  );
}