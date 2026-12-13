import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, Plus, Search, BellRing } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import {
  coupleNames,
  downloadCsv,
  formatShortDate,
  guestsToCsv,
  inviteUrl,
} from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GuestTable from "@/components/guests/GuestTable";
import GuestDialog from "@/components/guests/GuestDialog";
import RemindDialog from "@/components/guests/RemindDialog";

export const Route = createFileRoute("/_authed/weddings/$weddingId/guests")({
  head: () => ({ meta: [{ title: "Invités — Noces" }] }),
  component: GuestsPage,
});

const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "confirmed", label: "Présents" },
  { id: "pending", label: "En attente" },
  { id: "declined", label: "Absents" },
];

function GuestsPage() {
  const { weddingId } = Route.useParams();
  const { wedding } = useWedding(weddingId);
  const [guests, setGuests] = useState([]);
  const [pendingGuests, setPendingGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [remindOpen, setRemindOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filter !== "all") query.set("status", filter);
      if (search.trim()) query.set("search", search.trim());
      const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests?${query}`);
      setGuests(result.guests);
      setPendingGuests(result.pendingGuests);
    } catch (error) {
      toast.error(error.message || "Impossible de charger les invités");
    } finally {
      setLoading(false);
    }
  }, [weddingId, filter, search]);

  useEffect(() => {
    const timer = setTimeout(load, 220);
    return () => clearTimeout(timer);
  }, [load]);

  const pending = pendingGuests;

  const copyInvite = async () => {
    if (!wedding?.slug) return;
    try {
      await navigator.clipboard.writeText(inviteUrl(wedding.slug));
      toast.success("Lien d'invitation copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const removeGuest = async (guest) => {
    try {
      await apiRequest(`/api/guests/${encodeURIComponent(guest.id)}`, { method: "DELETE" });
      toast.success(`${guest.full_name} a été retiré de la liste`);
      load();
    } catch (error) {
      toast.error(error.message || "Suppression impossible");
    }
  };

  const exportCsv = () => {
    if (guests.length === 0) {
      toast.error("Aucun invité à exporter");
      return;
    }
    downloadCsv(`invites-${wedding?.slug || "noces"}.csv`, guestsToCsv(guests));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-[24px]">Liste des invités</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {guests.length} foyer(s) affiché(s){wedding ? ` · ${coupleNames(wedding)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            <Download className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => setRemindOpen(true)}
            disabled={pending.length === 0}
            className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
          >
            <BellRing className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            Relancer ({pending.length})
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
          >
            <Plus className="mr-2 h-3.5 w-3.5" strokeWidth={1.8} />
            Ajouter
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un invité"
            className="h-9 pl-9 text-[13px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                filter === item.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-sm border border-border bg-secondary/40" />
          ))}
        </div>
      ) : (
        <GuestTable
          guests={guests}
          onEdit={(guest) => {
            setEditing(guest);
            setDialogOpen(true);
          }}
          onDelete={removeGuest}
          onCopyInvite={copyInvite}
        />
      )}

      <p className="text-[12px] text-muted-foreground">
        Astuce : partagez votre lien unique, chaque invité s'enregistre lui-même avec ses
        coordonnées. Vous pouvez aussi ajouter un invité manuellement.
        {wedding?.rsvp_deadline
          ? ` Réponses attendues avant le ${formatShortDate(wedding.rsvp_deadline)}.`
          : ""}
      </p>

      <GuestDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        guest={editing}
        weddingId={weddingId}
        onSaved={load}
      />

      <RemindDialog
        open={remindOpen}
        onOpenChange={setRemindOpen}
        guests={pending}
        wedding={wedding}
        onReminded={load}
      />
    </div>
  );
}