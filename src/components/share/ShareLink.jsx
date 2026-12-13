import { useState } from "react";
import { toast } from "sonner";
import { Copy, ArrowUpRight, Check } from "lucide-react";
import { inviteUrl } from "@/lib/wedding";
import { Button } from "@/components/ui/button";

export default function ShareLink({ wedding }) {
  const [copied, setCopied] = useState("");
  const url = inviteUrl(wedding?.slug);
  const message = `Bonjour ! Nous avons la joie de vous convier à notre mariage. Toutes les informations et votre réponse se trouvent ici : ${url}`;

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(""), 2000);
      toast.success("Copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  return (
    <section className="rounded-sm border border-border bg-card p-5">
      <h2 className="font-heading text-[20px]">Votre lien d'invitation</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
        Un lien unique pour tous vos invités. Ils y renseignent leurs coordonnées, confirment leur
        présence et découvrent leur faire-part personnalisé.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <code className="flex-1 truncate rounded-sm border border-border bg-secondary/50 px-3 py-2.5 text-[12px]">
          {url || "—"}
        </code>
        <Button
          onClick={() => copy(url, "url")}
          variant="outline"
          className="h-10 shrink-0 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
        >
          {copied === "url" ? (
            <Check className="mr-2 h-3.5 w-3.5" strokeWidth={1.8} />
          ) : (
            <Copy className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
          )}
          Copier le lien
        </Button>
      </div>

      <div className="mt-6 border-t border-border pt-5">
        <p className="label-caps">Message prêt à envoyer</p>
        <p className="mt-3 rounded-sm border border-border bg-secondary/40 px-4 py-3 text-[13px] leading-relaxed text-foreground">
          {message}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            onClick={() => copy(message, "message")}
            variant="outline"
            className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
          >
            {copied === "message" ? (
              <Check className="mr-2 h-3.5 w-3.5" strokeWidth={1.8} />
            ) : (
              <Copy className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            )}
            Copier le message
          </Button>
          <Button asChild variant="ghost" className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            <a href={url} target="_blank" rel="noreferrer">
              <ArrowUpRight className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
              Ouvrir l'invitation
            </a>
          </Button>
        </div>
        <p className="mt-3 text-[11.5px] text-muted-foreground">
          À partager par WhatsApp, SMS, e-mail ou sur vos réseaux sociaux.
        </p>
      </div>
    </section>
  );
}