import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useWedding } from "@/hooks/useWedding";
import { coupleNames, formatShortDate } from "@/lib/wedding";
import WeddingTabs from "@/components/app/WeddingTabs";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authed/weddings/$weddingId")({
  head: () => ({ meta: [{ title: "Votre mariage — The Unique Invite" }] }),
  component: WeddingLayout,
});

function WeddingLayout() {
  const { weddingId } = Route.useParams();
  const { wedding, loading } = useWedding(weddingId);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
        Mon espace
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          {loading ? (
            <Skeleton className="h-9 w-56" />
          ) : (
            <h1 className="font-heading text-[clamp(1.9rem,1.3rem+2vw,2.6rem)] leading-tight">
              {wedding ? coupleNames(wedding) : "Faire-part introuvable"}
            </h1>
          )}
          {!loading && wedding && (
            <p className="mt-1 text-[13px] text-muted-foreground">
              {[formatShortDate(wedding.wedding_date), wedding.venue_name, wedding.venue_city]
                .filter(Boolean)
                .join(" · ") || "Complétez les informations du faire-part"}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <WeddingTabs weddingId={weddingId} />
      </div>

      <div className="mt-8">
        {!loading && !wedding ? (
          <div className="rounded-sm border border-dashed border-border px-6 py-16 text-center">
            <p className="text-[13.5px] text-muted-foreground">
              Ce faire-part n'existe pas ou ne vous appartient pas.
            </p>
            <Link to="/dashboard" className="mt-4 inline-block text-[12px] uppercase tracking-[0.14em] underline">
              Retour à mon espace
            </Link>
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </main>
  );
}