import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CountryInput from "@/components/forms/CountryInput";
import PhoneInput from "@/components/forms/PhoneInput";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EMPTY = {
  full_name: "",
  email: "",
  phone: "",
  address_line: "",
  postal_code: "",
  city: "",
  country: "France",
  status: "pending",
  party_size: 1,
  message: "",
};

export default function GuestDialog({ open, onOpenChange, guest, weddingId, ownerId, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(guest ? { ...EMPTY, ...guest, party_size: guest.party_size || 1 } : EMPTY);
  }, [open, guest]);

  const update = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim()) {
      setError("Le nom est nécessaire.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      full_name: form.full_name.trim(),
      email: form.email,
      phone: form.phone,
      address_line: form.address_line,
      postal_code: form.postal_code,
      city: form.city,
      country: form.country,
      status: form.status,
      party_size: Number(form.party_size) || 1,
      message: form.message,
    };
    try {
      if (guest) {
        await apiRequest(`/api/guests/${encodeURIComponent(guest.id)}`, { method: "PATCH", body: payload });
      } else {
        await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests`, { method: "POST", body: payload });
      }
      onSaved();
      onOpenChange(false);
    } catch {
      setError("L'enregistrement a échoué. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-normal">
            {guest ? "Modifier l'invité" : "Ajouter un invité"}
          </DialogTitle>
          <DialogDescription>
            Les coordonnées servent au suivi des réponses et, si vous le souhaitez, à l'envoi
            postal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="guest_name">Nom et prénom</Label>
            <Input id="guest_name" value={form.full_name} onChange={update("full_name")} placeholder="Léa Martin" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="guest_email">E-mail</Label>
              <Input id="guest_email" type="email" value={form.email} onChange={update("email")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="guest_phone">Téléphone</Label>
              <PhoneInput id="guest_phone" value={form.phone} onChange={(phone) => setForm((current) => ({ ...current, phone }))} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guest_address">Adresse postale</Label>
            <Input id="guest_address" value={form.address_line} onChange={update("address_line")} placeholder="12 rue des Lilas" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="guest_zip">Code postal</Label>
              <Input id="guest_zip" value={form.postal_code} onChange={update("postal_code")} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="guest_city">Ville</Label>
              <Input id="guest_city" value={form.city} onChange={update("city")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guest_country">Pays</Label>
            <CountryInput id="guest_country" value={form.country} onChange={update("country")} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Statut</Label>
              <Select
                value={form.status}
                onValueChange={(value) => setForm((current) => ({ ...current, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="confirmed">Présent</SelectItem>
                  <SelectItem value="declined">Absent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="guest_party">Convives</Label>
              <Input
                id="guest_party"
                type="number"
                min={1}
                max={20}
                value={form.party_size}
                onChange={update("party_size")}
              />
            </div>
          </div>

          {error && <p className="text-[12.5px] text-destructive">{error}</p>}

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}