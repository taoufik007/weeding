import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clock3, Crown, Plus } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import WeddingCard from "@/components/app/WeddingCard";
import CreateWeddingDialog from "@/components/app/CreateWeddingDialog";
import { REGISTRATION_MODELS } from "@/lib/registration-catalog";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "Mon espace — The Unique Invite" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
  const selectedModelName = REGISTRATION_MODELS.find((model) => model.id === user?.selectedModelId)?.name || "";
  const packageInfo = user?.packageKey ? {
    name: user.packageName,
    modelName: selectedModelName,
  } : null;
  const [weddings, setWeddings] = useState(null);
  const [counts, setCounts] = useState({});

  useEffect(() => {
    let alive = true;

    const run = async () => {
      const { weddings: items } = await apiRequest("/api/weddings");
      if (!alive) return;
      setWeddings(items);
      if (alive) {
        setCounts(Object.fromEntries(items.map((wedding) => [wedding.id, {
          total: wedding.guest_total,
          confirmed: wedding.guest_confirmed,
          declined: wedding.guest_declined,
          pending: wedding.guest_pending,
        }])));
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, []);

  const firstName = (user?.name || user?.full_name || user?.email || "").split(" ")[0];
  const expiresAt = user?.accessExpiresAt ? new Date(user.accessExpiresAt) : null;
  const remainingDays = expiresAt && !Number.isNaN(expiresAt.getTime())
    ? Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 86_400_000))
    : null;
  const remainingLabel = remainingDays == null
    ? null
    : remainingDays >= 30
      ? `${Math.floor(remainingDays / 30)} mois et ${remainingDays % 30} jour${remainingDays % 30 > 1 ? "s" : ""}`
      : `${remainingDays} jour${remainingDays > 1 ? "s" : ""}`;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps">Mon espace</p>
          <h1 className="mt-3 font-heading text-[clamp(2rem,1.4rem+2vw,2.9rem)] leading-tight">
            {firstName ? `Bonjour ${firstName}.` : "Bonjour."}
          </h1>
          <p className="mt-2 max-w-md text-[14px] leading-relaxed text-muted-foreground">
            Retrouvez vos faire-part, votre liste d'invités et les réponses reçues.
          </p>
        </div>

        <CreateWeddingDialog
          packageInfo={packageInfo}
          trigger={
            <Button className="h-10 rounded-sm bg-accent px-5 text-[12px] uppercase tracking-[0.14em] text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" strokeWidth={1.8} />
              Nouveau faire-part
            </Button>
          }
        />
      </div>

      {packageInfo && (
        <section className="mt-8 overflow-hidden rounded-[20px] border border-[#d6b370]/35 bg-[linear-gradient(135deg,#10281f,#173a2d)] px-5 py-5 text-[#f7efde] sm:flex sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#d6b370]/35 bg-[#d6b370]/10 text-[#d6b370]"><Crown className="h-4 w-4" /></span>
            <div>
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#d6b370]">Votre pack</p>
              <h2 className="mt-1 font-heading text-[22px]">{packageInfo.name}</h2>
              {packageInfo.modelName && <p className="mt-1 text-[12px] text-[#f7efde]/65">Modèle inclus : {packageInfo.modelName}</p>}
            </div>
          </div>
          {remainingLabel && (
            <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 sm:mt-0">
              <Clock3 className="h-3.5 w-3.5 text-[#d6b370]" />
              <span className="text-[11px] text-[#f7efde]/85">Restant : <strong className="text-[#e8c987]">{remainingLabel}</strong></span>
            </div>
          )}
        </section>
      )}

      <div className="mt-12">
        {weddings === null && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Skeleton className="h-56 w-full rounded-sm" />
            <Skeleton className="h-56 w-full rounded-sm" />
          </div>
        )}

        {weddings?.length === 0 && (
          <div className="rounded-sm border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
            <h2 className="font-heading text-[24px]">Aucun faire-part pour l'instant</h2>
            <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
              Créez votre premier faire-part, choisissez un modèle et partagez le lien à vos
              invités.
            </p>
            <CreateWeddingDialog
              packageInfo={packageInfo}
              trigger={
                <Button className="mt-6 h-10 rounded-sm bg-accent px-5 text-[12px] uppercase tracking-[0.14em] text-accent-foreground hover:bg-accent/90">
                  Créer mon faire-part
                </Button>
              }
            />
          </div>
        )}

        {weddings && weddings.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            {weddings.map((wedding) => (
              <WeddingCard key={wedding.id} wedding={wedding} stats={counts[wedding.id]} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}