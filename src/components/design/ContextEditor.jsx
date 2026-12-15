import { AlignCenter, AlignLeft, AlignRight, ImagePlus, Palette, RotateCcw, Trash2 } from "lucide-react";
import { FONT_OPTIONS } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ContextEditor({ selection, draft, onChange, onReset, onPhoto, onAddressChange }) {
  if (!selection) {
    return (
      <div className="rounded-sm border border-dashed border-border px-4 py-5 text-[12px] leading-relaxed text-muted-foreground">
        Cliquez sur un texte dans l’invitation pour le modifier directement.
      </div>
    );
  }

  const settings = draft.model_settings || {};
  const elements = settings.elements || {};
  const element = elements[selection.key] || {};
  const isPhoto = selection.key.startsWith("photo:");

  if (isPhoto) {
    const photoKey = selection.key.slice(6);
    const photo = settings.photos?.[photoKey];
    return (
      <div className="space-y-4 rounded-sm border border-border bg-card p-4">
        <div>
          <p className="label-caps">Emplacement photo</p>
          <p className="mt-1 text-[12px] text-muted-foreground">Choisissez une image pour ce cadre.</p>
        </div>
        {photo && <img src={photo} alt="Aperçu de la photo" className="h-36 w-full rounded-sm object-cover" />}
        <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input px-3 text-[11.5px] uppercase tracking-[0.12em]">
          <ImagePlus className="h-4 w-4" />
          {photo ? "Remplacer la photo" : "Ajouter une photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => onPhoto?.(photoKey, event.target.files?.[0])} />
        </label>
        {photo && (
          <Button type="button" variant="outline" className="w-full" onClick={() => onPhoto?.(photoKey, null)}>
            <Trash2 className="mr-2 h-3.5 w-3.5" />Retirer la photo
          </Button>
        )}
      </div>
    );
  }

  const updateElement = (changes) => {
    onChange({
      model_settings: {
        ...settings,
        elements: {
          ...elements,
          [selection.key]: { ...element, ...changes },
        },
      },
    });
  };

  const isVenue = ["c.venue", "c.cityLine"].includes(selection.key);

  return (
    <div className="space-y-4 rounded-sm border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="label-caps">Élément sélectionné</p>
          <p className="mt-1 max-w-[220px] truncate text-[12px] text-muted-foreground">{selection.text || selection.key}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onReset} aria-label="Réinitialiser cet élément">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="context-text">{isVenue ? (selection.key === "c.venue" ? "Nom du lieu" : "Ville") : "Texte"}</Label>
        <Input
          id="context-text"
          value={selection.value || ""}
          onChange={(event) => selection.onTextChange(event.target.value)}
        />
      </div>

      {isVenue && (
        <div className="space-y-1.5 rounded-md border border-[#d6b370]/30 bg-[#d6b370]/8 p-3">
          <Label htmlFor="context-map-address">Adresse pour Google Maps</Label>
          <Input
            id="context-map-address"
            value={draft.venue_address || ""}
            onChange={(event) => onAddressChange?.(event.target.value)}
            placeholder="Adresse complète de la salle"
          />
          <p className="text-[11px] leading-relaxed text-muted-foreground">Cette adresse ouvre Google Maps. Elle n’est pas affichée sur le faire-part.</p>
          {draft.venue_address && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([draft.venue_name, draft.venue_address, draft.venue_city].filter(Boolean).join(", "))}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-9 items-center justify-center rounded-md border border-[#d6b370]/50 text-[11px] uppercase tracking-[0.12em] text-[#99573a]"
            >
              Voir sur Google Maps
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="context-size">Taille</Label>
          <Input id="context-size" type="number" min="8" max="120" value={element.size || ""} onChange={(event) => updateElement({ size: event.target.value })} placeholder="Auto" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="context-color">Couleur</Label>
          <div className="flex h-9 items-center gap-2 rounded-md border border-input px-2">
            <Palette className="h-3.5 w-3.5 text-muted-foreground" />
            <input id="context-color" type="color" value={element.color || "#4f5538"} onChange={(event) => updateElement({ color: event.target.value })} className="h-6 w-full cursor-pointer border-0 bg-transparent" />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="context-font">Police</Label>
        <select id="context-font" value={element.font || ""} onChange={(event) => updateElement({ font: event.target.value })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-[12px]">
          <option value="">Police du modèle</option>
          {FONT_OPTIONS.map((font) => <option key={font.id} value={font.id}>{font.label}</option>)}
        </select>
      </div>

      <div>
        <Label>Alignement</Label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[{ id: "left", icon: AlignLeft }, { id: "center", icon: AlignCenter }, { id: "right", icon: AlignRight }].map(({ id, icon: Icon }) => (
            <button key={id} type="button" onClick={() => updateElement({ align: id })} className={`grid h-9 place-items-center rounded-md border ${element.align === id ? "border-foreground bg-secondary" : "border-input"}`} aria-label={`Aligner à ${id}`}>
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="context-x">Position X</Label>
          <Input id="context-x" type="number" min="-200" max="200" value={element.x || 0} onChange={(event) => updateElement({ x: Number(event.target.value) })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="context-y">Position Y</Label>
          <Input id="context-y" type="number" min="-200" max="200" value={element.y || 0} onChange={(event) => updateElement({ y: Number(event.target.value) })} />
        </div>
      </div>
    </div>
  );
}
