import { ImagePlus, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function TextEditor({ draft, onChange, onUpload, uploading }) {
  const set = (key) => (event) => onChange({ [key]: event.target.value });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="partner_one">Prénom 1</Label>
          <Input id="partner_one" value={draft.partner_one || ""} onChange={set("partner_one")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="partner_two">Prénom 2</Label>
          <Input id="partner_two" value={draft.partner_two || ""} onChange={set("partner_two")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="wedding_date">Date</Label>
          <Input id="wedding_date" type="date" value={draft.wedding_date || ""} onChange={set("wedding_date")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ceremony_time">Heure</Label>
          <Input id="ceremony_time" value={draft.ceremony_time || ""} onChange={set("ceremony_time")} placeholder="16h00" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="venue_name">Lieu</Label>
          <Input id="venue_name" value={draft.venue_name || ""} onChange={set("venue_name")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="venue_city">Ville</Label>
          <Input id="venue_city" value={draft.venue_city || ""} onChange={set("venue_city")} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="venue_address">Adresse du lieu</Label>
        <Input
          id="venue_address"
          value={draft.venue_address || ""}
          onChange={set("venue_address")}
          placeholder="12 route des Vignes, 35000 Rennes"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="invitation_title">Sur-titre</Label>
        <Input
          id="invitation_title"
          value={draft.invitation_title || ""}
          onChange={set("invitation_title")}
          placeholder="Nous nous marions"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="welcome_message">Texte d'invitation</Label>
        <Textarea
          id="welcome_message"
          rows={4}
          value={draft.welcome_message || ""}
          onChange={set("welcome_message")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="closing_message">Formule de clôture</Label>
        <Input
          id="closing_message"
          value={draft.closing_message || ""}
          onChange={set("closing_message")}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="dress_code">Dress code</Label>
          <Input
            id="dress_code"
            value={draft.dress_code || ""}
            onChange={set("dress_code")}
            placeholder="Élégance & raffinement"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dress_code_note">Précision tenue</Label>
          <Input
            id="dress_code_note"
            value={draft.dress_code_note || ""}
            onChange={set("dress_code_note")}
            placeholder="Tenue de soirée"
          />
        </div>
      </div>

      <div>
        <p className="label-caps">Photo de couverture</p>
        <div className="mt-3 flex items-center gap-3">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-sm border border-border px-3 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground">
            <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.6} />
            {uploading ? "Envoi…" : draft.cover_image ? "Remplacer" : "Ajouter une photo"}
            <input type="file" accept="image/*" className="sr-only" onChange={onUpload} disabled={uploading} />
          </label>
          {draft.cover_image && (
            <button
              type="button"
              onClick={() => onChange({ cover_image: "" })}
              className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
              Retirer
            </button>
          )}
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          La photo apparaît sur la mise en page éditoriale. Les images ajoutées sont stockées
          publiquement, car vos invités les voient via le lien d'invitation.
        </p>
      </div>
    </div>
  );
}