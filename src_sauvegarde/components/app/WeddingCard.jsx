import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { coupleNames, formatShortDate } from "@/lib/wedding";

export default function WeddingCard({ wedding, stats }) {
  const responseRate =
    stats?.total > 0 ? Math.round(((stats.confirmed + stats.declined) / stats.total) * 100) : 0;

  return (
    <Link
      to="/weddings/$weddingId"
      params={{ weddingId: wedding.id }}
      className="group flex flex-col justify-between rounded-sm border border-border bg-card p-6 transition-colors hover:border-foreground/25"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <p className="label-caps">{formatShortDate(wedding.wedding_date) || "Date à définir"}</p>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
        <h3 className="mt-3 font-heading text-[27px] leading-tight">{coupleNames(wedding)}</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {[wedding.venue_name, wedding.venue_city].filter(Boolean).join(" · ") || "Lieu à définir"}
        </p>
      </div>

      <div className="mt-8 flex items-end justify-between border-t border-border pt-4">
        <div>
          <p className="font-display text-[22px] leading-none">{stats?.total ?? 0}</p>
          <p className="mt-1 text-[11.5px] uppercase tracking-[0.16em] text-muted-foreground">invités</p>
        </div>
        <div>
          <p className="font-display text-[22px] leading-none text-[hsl(92_20%_32%)]">{stats?.confirmed ?? 0}</p>
          <p className="mt-1 text-[11.5px] uppercase tracking-[0.16em] text-muted-foreground">présents</p>
        </div>
        <div>
          <p className="font-display text-[22px] leading-none">{responseRate}%</p>
          <p className="mt-1 text-[11.5px] uppercase tracking-[0.16em] text-muted-foreground">réponses</p>
        </div>
      </div>
    </Link>
  );
}