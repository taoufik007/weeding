import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import WeddingCard from "@/components/app/WeddingCard";
import CreateWeddingDialog from "@/components/app/CreateWeddingDialog";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "Mon espace — Noces" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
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
          trigger={
            <Button className="h-10 rounded-sm bg-accent px-5 text-[12px] uppercase tracking-[0.14em] text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" strokeWidth={1.8} />
              Nouveau faire-part
            </Button>
          }
        />
      </div>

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