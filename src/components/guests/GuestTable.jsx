import { Pencil, Trash2, Link2 } from "lucide-react";
import { STATUS_LABELS } from "@/lib/wedding";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const PILL = {
  confirmed: "border-[hsl(92_20%_35%)]/30 bg-[hsl(92_26%_93%)] text-[hsl(92_22%_28%)]",
  declined: "border-[hsl(12_50%_45%)]/25 bg-[hsl(12_55%_95%)] text-[hsl(12_45%_38%)]",
  pending: "border-border bg-secondary text-muted-foreground",
};

export default function GuestTable({ guests, onEdit, onDelete, onCopyInvite }) {
  if (guests.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-border px-6 py-14 text-center">
        <p className="font-heading text-[20px]">Aucun invité dans cette sélection</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Ajoutez un invité manuellement ou partagez votre lien.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-border bg-card">
      <div className="hidden grid-cols-[1.4fr_1.4fr_0.9fr_0.5fr_auto] items-center gap-4 border-b border-border px-5 py-3 text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground lg:grid">
        <span>Invité</span>
        <span>Contact</span>
        <span>Statut</span>
        <span>Convives</span>
        <span className="w-24 text-right">Actions</span>
      </div>

      <ul className="divide-y divide-border">
        {guests.map((guest) => (
          <li
            key={guest.id}
            className="grid grid-cols-1 items-center gap-3 px-5 py-4 lg:grid-cols-[1.4fr_1.4fr_0.9fr_0.5fr_auto] lg:gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-[14.5px]">{guest.full_name}</p>
              <p className="truncate text-[12px] text-muted-foreground">
                {[guest.address_line, guest.postal_code, guest.city].filter(Boolean).join(", ") ||
                  "Adresse non renseignée"}
              </p>
            </div>

            <div className="min-w-0 text-[12.5px] text-muted-foreground">
              <p className="truncate">{guest.email || "—"}</p>
              <p className="truncate">{guest.phone || "—"}</p>
            </div>

            <div>
              <span
                className={`inline-block rounded-full border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] ${PILL[guest.status] || PILL.pending}`}
              >
                {STATUS_LABELS[guest.status] || guest.status}
              </span>
            </div>

            <p className="text-[13px] text-muted-foreground">{guest.party_size || 1}</p>

            <div className="flex items-center gap-1 lg:justify-end">
              <button
                type="button"
                onClick={() => onCopyInvite(guest)}
                title="Copier le lien d'invitation"
                className="rounded-sm p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => onEdit(guest)}
                title="Modifier"
                className="rounded-sm p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
              </button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    title="Supprimer"
                    className="rounded-sm p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Retirer {guest.full_name} ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      L'invité et ses réponses seront supprimés de la liste. Cette action est
                      définitive.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(guest)}>Supprimer</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}