import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatShortDate, STATUS_LABELS } from "@/lib/wedding";
import InvitationCard from "@/components/invitation/InvitationCard";
import LuxeInvitation from "@/components/invitation/LuxeInvitation";
import RsvpForm from "@/components/invitation/RsvpForm";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/i/$slug")({
  head: () => ({
    meta: [
      { title: "Votre invitation — Noces" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InvitationPage,
});

function InvitationPage() {
  const { slug } = Route.useParams();
  const [wedding, setWedding] = useState(undefined);
  const [guest, setGuest] = useState(null);

  useEffect(() => {
    let alive = true;
    apiRequest(`/api/public/invitations/${encodeURIComponent(slug)}`)
      .then((result) => {
        if (alive) setWedding(result.wedding);
      })
      .catch(() => {
        if (alive) setWedding(null);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (wedding === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <PublicHeader />
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 lg:grid-cols-[minmax(0,400px)_1fr]">
          <Skeleton className="aspect-[3/4] w-full rounded-sm" />
          <Skeleton className="h-96 w-full rounded-sm" />
        </div>
      </div>
    );
  }

  if (wedding === null) {
    return (
      <div className="min-h-screen bg-background">
        <PublicHeader />
        <div className="mx-auto max-w-lg px-5 py-24 text-center">
          <h1 className="font-heading text-[30px]">Invitation introuvable</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
            Ce lien n'est plus actif ou l'adresse a été mal recopiée. Demandez un nouveau lien aux
            mariés.
          </p>
        </div>
      </div>
    );
  }

  const luxe = wedding.theme?.variant === "luxe";
  const rsvpBlock = guest ? (
    <ThankYou guest={guest} wedding={wedding} />
  ) : (
    <RsvpForm
      wedding={wedding}
      slug={slug}
      onSubmitted={setGuest}
      variant={luxe ? "plain" : undefined}
    />
  );

  if (luxe) {
    return (
      <div className="min-h-screen" style={{ background: wedding.theme?.colors?.bg }}>
        <LuxeInvitation wedding={wedding} guestName={guest?.full_name} withGate>
          {rsvpBlock}
        </LuxeInvitation>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,400px)_1fr] lg:items-start">
          <div className="mx-auto w-full max-w-sm">
            <div className="aspect-[3/4] overflow-hidden rounded-sm border border-border shadow-[0_30px_80px_-50px_rgba(34,31,27,0.8)]">
              <InvitationCard wedding={wedding} guestName={guest?.full_name} />
            </div>
            <p className="mt-4 text-center text-[11.5px] uppercase tracking-[0.16em] text-muted-foreground">
              {[formatShortDate(wedding.wedding_date), wedding.venue_city].filter(Boolean).join(" · ")}
            </p>
          </div>

          <div>{rsvpBlock}</div>
        </div>
      </main>
    </div>
  );
}

function PublicHeader() {
  return (
    <header className="border-b border-border/70 py-5 text-center">
      <span className="font-heading text-[22px] leading-none">Noces</span>
      <span className="ml-1 inline-block h-1 w-1 rounded-full align-middle bg-accent" />
    </header>
  );
}

function ThankYou({ guest, wedding }) {
  const firstName = guest.full_name.split(" ")[0];
  const postal = wedding.send_mode === "postal" || wedding.send_mode === "both";

  return (
    <div className="rounded-sm border border-border bg-card p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-accent">
        <Check className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <h2 className="mt-4 font-heading text-[28px] leading-tight">Merci {firstName}.</h2>
      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
        Votre réponse a bien été transmise aux mariés. Voici votre faire-part personnalisé.
      </p>

      <dl className="mt-6 space-y-3 border-t border-border pt-5 text-[13.5px]">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Votre réponse</dt>
          <dd className="font-medium">{STATUS_LABELS[guest.status] || guest.status}</dd>
        </div>
        {guest.status === "confirmed" && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Convives</dt>
            <dd>{guest.party_size}</dd>
          </div>
        )}
        {wedding.wedding_date && (
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Date</dt>
            <dd>{formatShortDate(wedding.wedding_date)}</dd>
          </div>
        )}
      </dl>

      <p className="mt-6 rounded-sm border border-border bg-secondary/40 px-4 py-3 text-[12.5px] leading-relaxed text-muted-foreground">
        {postal
          ? "Vous recevrez également votre faire-part imprimé par courrier."
          : "Conservez ce lien : il vous permet de retrouver votre faire-part à tout moment."}
      </p>
    </div>
  );
}