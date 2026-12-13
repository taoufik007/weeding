import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "digital", label: "Numérique", hint: "Un lien, aucun envoi" },
  { id: "postal", label: "Courrier", hint: "Faire-part imprimé" },
  { id: "both", label: "Les deux", hint: "Lien + courrier" },
];

const FORMATS = [
  { id: "simple", label: "Carte simple" },
  { id: "double", label: "Carte double" },
  { id: "grand", label: "Grand format A5" },
];

const PAPERS = [
  { id: "mat", label: "Papier mat 300 g" },
  { id: "texture", label: "Papier texturé" },
  { id: "coton", label: "Papier coton 600 g" },
];

const FINISHES = [
  { id: "aucune", label: "Sans finition" },
  { id: "doree", label: "Dorure à chaud" },
  { id: "gaufrage", label: "Gaufrage à sec" },
];

export default function PostalSettings({ wedding, onSaved }) {
  const [form, setForm] = useState({
    send_mode: "digital",
    physical_format: "double",
    physical_paper: "mat",
    physical_finish: "aucune",
    physical_quantity: 50,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!wedding) return;
    setForm({
      send_mode: wedding.send_mode || "digital",
      physical_format: wedding.physical_format || "double",
      physical_paper: wedding.physical_paper || "mat",
      physical_finish: wedding.physical_finish || "aucune",
      physical_quantity: wedding.physical_quantity || 50,
    });
  }, [wedding]);

  const postal = form.send_mode !== "digital";

  const save = async () => {
    setSaving(true);
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(wedding.id)}`, {
        method: "PATCH",
        body: { ...form, physical_quantity: Number(form.physical_quantity) || 0 },
      });
      await onSaved();
      toast.success("Options d'envoi enregistrées");
    } catch {
      toast.error("Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-sm border border-border bg-card p-5">
      <h2 className="font-heading text-[20px]">Mode d'envoi</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
        Le choix détermine ce que reçoit votre invité après avoir répondu.
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setForm((current) => ({ ...current, send_mode: mode.id }))}
            className={cn(
              "rounded-sm border px-3 py-3 text-left transition-colors",
              form.send_mode === mode.id
                ? "border-foreground bg-secondary/60"
                : "border-border hover:border-foreground/30",
            )}
          >
            <span className="block text-[13px]">{mode.label}</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">{mode.hint}</span>
          </button>
        ))}
      </div>

      {postal && (
        <div className="mt-6 space-y-4 border-t border-border pt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Format</Label>
              <Select
                value={form.physical_format}
                onValueChange={(value) => setForm((c) => ({ ...c, physical_format: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FORMATS.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Papier</Label>
              <Select
                value={form.physical_paper}
                onValueChange={(value) => setForm((c) => ({ ...c, physical_paper: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAPERS.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Finition</Label>
              <Select
                value={form.physical_finish}
                onValueChange={(value) => setForm((c) => ({ ...c, physical_finish: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FINISHES.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quantity">Quantité estimée</Label>
              <Input
                id="quantity"
                type="number"
                min={1}
                value={form.physical_quantity}
                onChange={(event) =>
                  setForm((c) => ({ ...c, physical_quantity: event.target.value }))
                }
              />
            </div>
          </div>

          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            Ces préférences serviront à préparer votre commande d'impression. Les adresses
            collectées auprès de vos invités sont prêtes à être exportées ci-dessous.
          </p>
        </div>
      )}

      <Button
        onClick={save}
        disabled={saving}
        className="mt-5 h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
      >
        {saving ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </section>
  );
}