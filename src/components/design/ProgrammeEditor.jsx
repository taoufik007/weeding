import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMPTY = { time: "", title: "", description: "" };

export default function ProgrammeEditor({ schedule = [], onChange }) {
  const rows = Array.isArray(schedule) ? schedule : [];

  const update = (index, key, value) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  return (
    <div className="space-y-3">
      <p className="label-caps">Programme de la journée</p>
      <p className="text-[11.5px] leading-relaxed text-muted-foreground">
        Les moments apparaissent dans l'ordre de la liste sur les modèles d'édition.
      </p>

      {rows.map((row, index) => (
        <div key={index} className="rounded-sm border border-border p-3">
          <div className="flex items-center gap-2">
            <div className="w-24 shrink-0">
              <Label htmlFor={`moment_time_${index}`} className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                Heure
              </Label>
              <Input
                id={`moment_time_${index}`}
                value={row.time || ""}
                onChange={(event) => update(index, "time", event.target.value)}
                placeholder="16h00"
                className="mt-1 h-8"
              />
            </div>
            <div className="min-w-0 flex-1">
              <Label htmlFor={`moment_title_${index}`} className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                Moment
              </Label>
              <Input
                id={`moment_title_${index}`}
                value={row.title || ""}
                onChange={(event) => update(index, "title", event.target.value)}
                placeholder="Cérémonie"
                className="mt-1 h-8"
              />
            </div>
            <button
              type="button"
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
              className="mt-4 shrink-0 text-muted-foreground transition-colors hover:text-destructive"
              aria-label="Supprimer ce moment"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>
          <Input
            value={row.description || ""}
            onChange={(event) => update(index, "description", event.target.value)}
            placeholder="Échange des vœux dans les jardins"
            className="mt-2 h-8"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...rows, { ...EMPTY }])}
        className="inline-flex items-center gap-1.5 rounded-sm border border-border px-3 py-2 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
        Ajouter un moment
      </button>
    </div>
  );
}