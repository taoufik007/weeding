import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, Mail, MapPin, MessageCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";
import { useWedding } from "@/hooks/useWedding";
import { addressesToCsv, downloadCsv } from "@/lib/wedding";
import ShareLink from "@/components/share/ShareLink";
import PostalSettings from "@/components/share/PostalSettings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authed/weddings/$weddingId/share")({
  head: () => ({ meta: [{ title: "Partage et envoi — The Unique Invite" }] }),
  component: SharePage,
});

function SharePage() {
  const { weddingId } = Route.useParams();
  const { user } = useAuth();
  const canManageGuests = user?.role === "admin" || hasPackageFeature(user?.packageKey, "standard");
  const isPremium = user?.role === "admin" || hasPackageFeature(user?.packageKey, "premium");
  const { wedding, loading, reload } = useWedding(weddingId);
  const [guests, setGuests] = useState([]);

  useEffect(() => {
    if (!canManageGuests) {
      setGuests([]);
      return;
    }
    let alive = true;
    apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests`)
      .then(({ guests: result }) => { if (alive) setGuests(result); })
      .catch(() => { if (alive) setGuests([]); });
    return () => {
      alive = false;
    };
  }, [weddingId, canManageGuests]);

  const withAddress = guests.filter((guest) => guest.address_line || guest.city);

  const exportAddresses = () => {
    if (withAddress.length === 0) {
      toast.error("Aucune adresse collectée pour l'instant");
      return;
    }
    downloadCsv(`adresses-${wedding?.slug || "noces"}.csv`, addressesToCsv(guests));
  };

  const inviteMessage = `Bonjour ! Nous avons la joie de vous convier au mariage de ${wedding ? `${wedding.partner_one} et ${wedding.partner_two}` : ""}. Toutes les informations et votre réponse se trouvent ici : ${wedding?.slug ? `${window.location.origin}/i/${wedding.slug}` : ""}`;
  const selectedEmailList = guests.filter((guest) => guest.email).map((guest) => guest.email).join(",");
  const whatsappGroupUrl = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;
  const gmailGroupUrl = `mailto:${encodeURIComponent(selectedEmailList)}?subject=${encodeURIComponent("Invitation à notre mariage")}&body=${encodeURIComponent(inviteMessage)}`;

  if (loading || !wedding) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-sm" />
        <Skeleton className="h-64 rounded-sm" />
      </div>
    );
  }

  return (
    <div className={`grid gap-6 ${isPremium ? "lg:grid-cols-2" : "lg:grid-cols-1"}`}>
      <div className="space-y-6">
        <ShareLink wedding={wedding} />
        {isPremium && (
          <section className="rounded-sm border border-border bg-card p-5">
            <h2 className="font-heading text-[20px]">Partage Premium</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">Préparez un message pour votre groupe ou adressez une invitation à chaque invité.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={whatsappGroupUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#173a2d] px-3 text-[11px] uppercase tracking-[0.08em] text-white"><MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp · groupe</a>
              <a href={gmailGroupUrl} className="inline-flex h-10 items-center gap-2 rounded-sm border border-border px-3 text-[11px] uppercase tracking-[0.08em] text-foreground"><Mail className="h-4 w-4" aria-hidden="true" />Gmail · groupe</a>
            </div>
            {guests.length > 0 && <ul className="mt-5 divide-y divide-border border-t border-border">
              {guests.map((guest) => {
                const message = `Bonjour ${guest.full_name.split(" ")[0]}, nous avons la joie de vous convier au mariage${wedding?.wedding_date ? ` le ${wedding.wedding_date}` : ""}. Toutes les informations et votre réponse : ${wedding?.slug ? `${window.location.origin}/i/${wedding.slug}` : ""}`;
                return <li key={guest.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[12px]">
                  <span className="min-w-0 flex-1 truncate">{guest.full_name}</span>
                  <span className="flex gap-2">
                    {guest.phone && <a aria-label={`WhatsApp pour ${guest.full_name}`} href={`https://wa.me/${guest.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 border border-border px-2 text-muted-foreground hover:text-foreground"><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp</a>}
                    {guest.email && <a aria-label={`E-mail pour ${guest.full_name}`} href={`mailto:${encodeURIComponent(guest.email)}?subject=${encodeURIComponent("Invitation à notre mariage")}&body=${encodeURIComponent(message)}`} className="inline-flex h-8 items-center gap-1 border border-border px-2 text-muted-foreground hover:text-foreground"><Mail className="h-3.5 w-3.5" aria-hidden="true" /> E-mail</a>}
                  </span>
                </li>;
              })}
            </ul>}
          </section>
        )}
      </div>

      {isPremium && <div className="space-y-6">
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
      </div>}
    </div>
  );
}