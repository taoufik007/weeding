import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { coupleNames, formatShortDate, inviteUrl } from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function RemindDialog({ open, onOpenChange, guests, wedding, onReminded }) {
  const [copied, setCopied] = useState(null);

  const buildMessage = (guest) => {
    const firstName = guest.full_name.split(" ")[0];
    const date = formatShortDate(wedding?.wedding_date);
    const deadline = wedding?.rsvp_deadline
      ? ` avant le ${formatShortDate(wedding.rsvp_deadline)}`
      : "";
    return `Bonjour ${firstName}, nous espérons vous compter parmi nous pour le mariage de ${coupleNames(
      wedding,
    )}${date ? ` le ${date}` : ""}. Merci de confirmer votre présence${deadline} : ${inviteUrl(
      wedding?.slug,
    )}`;
  };

  const copy = async (guest) => {
    try {
      await navigator.clipboard.writeText(buildMessage(guest));
      await apiRequest(`/api/guests/${encodeURIComponent(guest.id)}/remind`, { method: "POST" });
      setCopied(guest.id);
      onReminded();
      toast.success(`Message pour ${guest.full_name.split(" ")[0]} copié`);
    } catch {
      toast.error("Copie impossible");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-normal">
            Relancer les invités sans réponse
          </DialogTitle>
          <DialogDescription>
            Copiez le message personnalisé, puis envoyez-le par WhatsApp, SMS ou e-mail. Le lien
            d'invitation y est déjà inclus.
          </DialogDescription>
        </DialogHeader>

        <ul className="divide-y divide-border">
          {guests.map((guest) => (
            <li key={guest.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-[14px]">{guest.full_name}</p>
                <p className="truncate text-[11.5px] text-muted-foreground">
                  {guest.last_reminded_at
                    ? `Déjà relancé le ${formatShortDate(guest.last_reminded_at.slice(0, 10))}`
                    : guest.email || guest.phone || "Pas de contact"}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => copy(guest)}
                className="h-8 shrink-0 rounded-sm text-[11px] uppercase tracking-[0.1em]"
              >
                <Copy className="mr-1.5 h-3 w-3" strokeWidth={1.7} />
                {copied === guest.id ? "Copié" : "Message"}
              </Button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}