import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, MapPin } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import { addressesToCsv, downloadCsv } from "@/lib/wedding";
import ShareLink from "@/components/share/ShareLink";
import PostalSettings from "@/components/share/PostalSettings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authed/weddings/$weddingId/share")({
  head: () => ({ meta: [{ title: "Partage et envoi — Noces" }] }),
  component: SharePage,
});

function SharePage() {
  const { weddingId } = Route.useParams();
  const { wedding, loading, reload } = useWedding(weddingId);
  const [guests, setGuests] = useState([]);

  useEffect(() => {
    let alive = true;
    apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests`)
      .then(({ guests: result }) => { if (alive) setGuests(result); })
      .catch(() => { if (alive) setGuests([]); });
    return () => {
      alive = false;
    };
  }, [weddingId]);

  const withAddress = guests.filter((guest) => guest.address_line || guest.city);

  const exportAddresses = () => {
    if (withAddress.length === 0) {
      toast.error("Aucune adresse collectée pour l'instant");
      return;
    }
    downloadCsv(`adresses-${wedding?.slug || "noces"}.csv`, addressesToCsv(guests));
  };

  if (loading || !wedding) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-sm" />
        <Skeleton className="h-64 rounded-sm" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <ShareLink wedding={wedding} />
      </div>

      <div className="space-y-6">
        <PostalSettings wedding={wedding} onSaved={reload} />

        <section className="rounded-sm border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-[20px]">Adresses pour l'impression</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {withAddress.length} adresse(s) complète(s) sur {guests.length} invité(s).
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-accent">
              <MapPin className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </div>

          <Button
            onClick={exportAddresses}
            variant="outline"
            className="mt-4 h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
          >
            <Download className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            Exporter les adresses (CSV)
          </Button>

          <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
            Le fichier contient une ligne par foyer, prêt à transmettre à votre imprimeur ou à
            utiliser pour l'affranchissement.
          </p>
        </section>
      </div>
    </div>
  );
}