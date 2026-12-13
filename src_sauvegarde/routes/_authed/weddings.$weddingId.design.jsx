import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import TemplatePicker from "@/components/design/TemplatePicker";
import ThemeEditor from "@/components/design/ThemeEditor";
import TextEditor from "@/components/design/TextEditor";
import ProgrammeEditor from "@/components/design/ProgrammeEditor";
import InvitationPreview from "@/components/invitation/InvitationPreview";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authed/weddings/$weddingId/design")({
  head: () => ({ meta: [{ title: "Personnaliser le faire-part — Noces" }] }),
  component: DesignPage,
});

const EDITABLE = [
  "partner_one",
  "partner_two",
  "wedding_date",
  "ceremony_time",
  "venue_name",
  "venue_city",
  "venue_address",
  "invitation_title",
  "welcome_message",
  "closing_message",
  "schedule",
  "dress_code",
  "dress_code_note",
  "cover_image",
  "template_id",
  "theme",
  "rsvp_deadline",
];

function DesignPage() {
  const { weddingId } = Route.useParams();
  const { wedding, loading, reload } = useWedding(weddingId);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (wedding) setDraft(wedding);
  }, [wedding]);

  const patch = (changes) => setDraft((current) => ({ ...current, ...changes }));

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const payload = {};
      for (const key of EDITABLE) payload[key] = draft[key];
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}`, { method: "PATCH", body: payload });
      await reload();
      toast.success("Faire-part enregistré");
    } catch {
      toast.error("L'enregistrement a échoué");
    } finally {
      setSaving(false);
    }
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("L'image doit faire 5 Mo maximum.");
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
        reader.readAsDataURL(file);
      });
      const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/cover`, {
        method: "POST",
        body: { dataUrl },
      });
      patch({ cover_image: result.cover_image });
    } catch {
      toast.error("Envoi de l'image impossible");
    } finally {
      setUploading(false);
    }
  };

  if (loading || !draft) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <Skeleton className="h-96 rounded-sm" />
        <Skeleton className="h-96 rounded-sm" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-[24px]">Personnaliser le faire-part</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            L'aperçu se met à jour au fur et à mesure. Pensez à enregistrer.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {wedding?.slug && (
            <Button asChild variant="outline" className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
              <a href={`/i/${wedding.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
                Voir côté invité
              </a>
            </Button>
          )}
          <Button onClick={save} disabled={saving} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <section>
            <h3 className="font-heading text-[19px]">Modèle</h3>
            <div className="mt-4">
              <TemplatePicker
                wedding={draft}
                value={draft.template_id}
                onSelect={(template) =>
                  patch({
                    template_id: template.id,
                    theme: JSON.parse(JSON.stringify(template.theme)),
                  })
                }
              />
            </div>
          </section>

          <section>
            <h3 className="font-heading text-[19px]">Style</h3>
            <div className="mt-4">
              <ThemeEditor theme={draft.theme || {}} onChange={(theme) => patch({ theme })} />
            </div>
          </section>

          <section>
            <h3 className="font-heading text-[19px]">Textes et détails</h3>
            <div className="mt-4">
              <TextEditor draft={draft} onChange={patch} onUpload={upload} uploading={uploading} />
            </div>
          </section>

          <section>
            <h3 className="font-heading text-[19px]">Programme</h3>
            <div className="mt-4">
              <ProgrammeEditor
                schedule={draft.schedule || []}
                onChange={(schedule) => patch({ schedule })}
              />
            </div>
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="label-caps">Aperçu</p>
          <div className="mt-3 aspect-[3/4] overflow-y-auto overscroll-contain rounded-sm border border-border shadow-[0_24px_70px_-45px_rgba(34,31,27,0.7)]">
            <InvitationPreview wedding={draft} compact={false} preview />
          </div>
          <p className="mt-3 text-center text-[11.5px] text-muted-foreground">
            Rendu du faire-part numérique
          </p>
          <Link
            to="/weddings/$weddingId/share"
            params={{ weddingId }}
            className="mt-4 block text-center text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Passer au partage
          </Link>
        </div>
      </div>
    </div>
  );
}