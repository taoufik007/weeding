import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Link2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import { coupleNames, inviteUrl, STATUS_LABELS } from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StatTile from "@/components/app/StatTile";
import InvitationCard from "@/components/invitation/InvitationCard";
import SelectedModelPreview from "@/components/invitation/SelectedModelPreview";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";

export const Route = createFileRoute("/_authed/weddings/$weddingId/")({
  head: () => ({ meta: [{ title: "Aperçu — The Unique Invite" }] }),
  component: OverviewPage,
});

function OverviewPage() {
  const { weddingId } = Route.useParams();
  const { user } = useAuth();
  const canManageGuests = user?.role === "admin" || hasPackageFeature(user?.packageKey, "standard");
  const canManageRsvp = user?.role === "admin" || ["standard", "premium"].includes(user?.packageKey);
  const { wedding } = useWedding(weddingId);
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    let alive = true;
    if (!canManageGuests) {
      setStats(null);
      setRecent([]);
      return () => { alive = false; };
    }
    const run = async () => {
      const { stats, guests } = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests`);
      if (!alive) return;
      setStats(stats);
      setRecent(guests.slice(0, 5));
    };
    run();
    return () => {
      alive = false;
    };
  }, [weddingId, canManageGuests]);

  const copyLink = async () => {
    if (!wedding?.slug) return;
    try {
      await navigator.clipboard.writeText(inviteUrl(wedding.slug));
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const responseRate =
    stats && stats.total > 0
      ? Math.round(((stats.confirmed + stats.declined) / stats.total) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {canManageGuests && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Invités" value={stats ? stats.total : "—"} hint="Foyers contactés" />
        <StatTile label="Présents" value={stats ? stats.confirmed : "—"} tone="accent" hint="Ont confirmé" />
        <StatTile label="En attente" value={stats ? stats.pending : "—"} hint="Sans réponse" />
        <StatTile label="Taux de réponse" value={stats ? `${responseRate}%` : "—"} hint={`${stats ? stats.declined : 0} absence(s)`} />
      </div>}

      <div className={`grid gap-8 ${canManageGuests ? "lg:grid-cols-[1.1fr_0.9fr]" : "lg:grid-cols-2"}`}>
        <div className="space-y-6">
          {canManageGuests && (
          <section className="rounded-sm border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-heading text-[20px]">Dernières réponses</h2>
              <Link
                to="/weddings/$weddingId/guests"
                params={{ weddingId }}
                className="text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
              >
                Toute la liste
              </Link>
            </div>

            {recent.length === 0 ? (
              <p className="px-5 py-8 text-[13.5px] text-muted-foreground">
                Aucune réponse pour l'instant. Partagez votre lien pour commencer à collecter les
                confirmations.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((guest) => (
                  <li key={guest.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[14px]">{guest.full_name}</p>
                      <p className="truncate text-[12px] text-muted-foreground">
                        {guest.email || guest.phone || guest.city || "Coordonnées à compléter"}
                      </p>
                    </div>
                    <StatusPill status={guest.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          )}

          <section className="rounded-sm border border-border bg-card p-5">
            <h2 className="font-heading text-[20px]">Votre lien d'invitation</h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Un seul lien à envoyer à vos invités. Ils renseignent leurs coordonnées et confirment
              leur présence.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <code className="flex-1 truncate rounded-sm border border-border bg-secondary/50 px-3 py-2.5 text-[12px] text-foreground">
                {wedding ? inviteUrl(wedding.slug) : "—"}
              </code>
              <Button onClick={copyLink} variant="outline" className="h-10 rounded-sm text-[12px] uppercase tracking-[0.12em]">
                <Copy className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
                Copier
              </Button>
            </div>
          </section>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[20px]">Votre faire-part</h2>
            <Link
              to="/weddings/$weddingId/design"
              params={{ weddingId }}
              className="text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
            >
              Personnaliser
            </Link>
          </div>
          <div className="mx-auto w-full max-w-[240px]">
            {wedding ? (
              wedding.selected_model_id ? (
                <SelectedModelPreview wedding={wedding} rsvpEnabled={canManageRsvp} />
              ) : (
                <InvitationCard wedding={wedding} />
              )
            ) : (
              <Skeleton className="h-full w-full rounded-none" />
            )}
          </div>
          {wedding && (
            <p className="text-center text-[12px] text-muted-foreground">
              {coupleNames(wedding)} · {wedding.template_id}
            </p>
          )}
          <Link
            to="/weddings/$weddingId/share"
            params={{ weddingId }}
            className="flex items-center justify-center gap-2 rounded-sm border border-dashed border-border px-4 py-3 text-[12px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            Partager et organiser l'envoi
          </Link>
        </section>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    confirmed: "border-[hsl(92_20%_35%)]/30 bg-[hsl(92_26%_93%)] text-[hsl(92_22%_28%)]",
    declined: "border-[hsl(12_50%_45%)]/25 bg-[hsl(12_55%_95%)] text-[hsl(12_45%_38%)]",
    pending: "border-border bg-secondary text-muted-foreground",
  };
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] ${styles[status] || styles.pending}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}