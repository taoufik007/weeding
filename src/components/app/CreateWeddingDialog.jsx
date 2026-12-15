import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { apiRequest } from "@/lib/api";
import { createDefaultWedding } from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function CreateWeddingDialog({ trigger, packageInfo }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    partner_one: "",
    partner_two: "",
    wedding_date: "",
    ceremony_time: "16h00",
    venue_name: "",
    venue_city: "",
    venue_address: "",
    invitation_title: "Nous nous marions",
  });

  const update = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.partner_one.trim() || !form.partner_two.trim()) {
      setError("Indiquez les deux prénoms.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const { wedding: created } = await apiRequest("/api/weddings", {
        method: "POST",
        body: createDefaultWedding(form),
      });
      setOpen(false);
      navigate({ to: "/weddings/$weddingId/design", params: { weddingId: created.id } });
    } catch {
      setError("La création a échoué. Réessayez dans un instant.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-normal">
            Créer votre faire-part
          </DialogTitle>
          <DialogDescription>
            {packageInfo
              ? `Formule ${packageInfo.name} · modèle ${packageInfo.modelName}. Complétez les informations des mariés pour commencer.`
              : "Quelques informations suffisent pour démarrer. Vous pourrez tout modifier ensuite."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="partner_one">Prénom 1</Label>
              <Input id="partner_one" value={form.partner_one} onChange={update("partner_one")} placeholder="Camille" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner_two">Prénom 2</Label>
              <Input id="partner_two" value={form.partner_two} onChange={update("partner_two")} placeholder="Adrien" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wedding_date">Date du mariage</Label>
            <Input id="wedding_date" type="date" value={form.wedding_date} onChange={update("wedding_date")} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ceremony_time">Heure de la cérémonie</Label>
              <Input id="ceremony_time" value={form.ceremony_time} onChange={update("ceremony_time")} placeholder="16h00" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="invitation_title">Titre du faire-part</Label>
              <Input id="invitation_title" value={form.invitation_title} onChange={update("invitation_title")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="venue_name">Lieu</Label>
              <Input id="venue_name" value={form.venue_name} onChange={update("venue_name")} placeholder="Domaine des Tilleuls" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="venue_city">Ville</Label>
              <Input id="venue_city" value={form.venue_city} onChange={update("venue_city")} placeholder="Aix-en-Provence" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="venue_address">Adresse du lieu</Label>
            <Input id="venue_address" value={form.venue_address} onChange={update("venue_address")} placeholder="Adresse complète" />
          </div>

          {error && <p className="text-[12.5px] text-destructive">{error}</p>}

          <Button type="submit" disabled={saving} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            {saving ? "Création…" : "Créer mon faire-part"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}