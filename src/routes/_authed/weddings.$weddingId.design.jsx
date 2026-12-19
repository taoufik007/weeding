import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import TemplatePicker from "@/components/design/TemplatePicker";
import SelectedModelPreview from "@/components/invitation/SelectedModelPreview";
import ContextEditor from "@/components/design/ContextEditor";
import ProgrammeEditor from "@/components/design/ProgrammeEditor";
import ModelConfigEditor from "@/components/design/ModelConfigEditor";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/AuthContext";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
export const Route = createFileRoute("/_authed/weddings/$weddingId/design")({
  head: () => ({ meta: [{ title: "Personnaliser le faire-part — The Unique Invite" }] }),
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
  "model_settings",
];

function DesignPage() {
  const { weddingId } = Route.useParams();
  const { wedding, loading, reload } = useWedding(weddingId);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [selection, setSelection] = useState(null);
  const [modelConfig, setModelConfig] = useState(null);
  const { user } = useAuth();
  const canManageRsvp = user?.role === "admin" || ["standard", "premium"].includes(user?.packageKey);

  useEffect(() => {
    if (wedding) setDraft(wedding);
  }, [wedding]);

  useEffect(() => {
    const modelId = draft?.selected_model_id;
    if (!modelId) {
      setModelConfig(null);
      return;
    }
    let active = true;
    fetch(`/modeles/${encodeURIComponent(modelId)}/config.json`)
      .then((response) => response.ok ? response.json() : null)
      .then((config) => {
        if (!active) return;
        setModelConfig(config);
      })
      .catch(() => active && setModelConfig(null));
    return () => { active = false; };
  }, [draft?.selected_model_id]);

  const parseFrenchDate = (value) => {
    const iso = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (iso) return value;
    const match = String(value || "").trim().toLowerCase().match(/^(\d{1,2})\s+(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)(?:\s+(\d{4}))?$/i);
    if (!match) return null;
    const months = { janvier: 1, février: 2, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, août: 8, aout: 8, septembre: 9, octobre: 10, novembre: 11, décembre: 12, decembre: 12 };
    const year = match[3] || new Date().getFullYear();
    const month = months[match[2].normalize("NFD").replace(/[\u0300-\u036f]/g, "")];
    if (!month) return null;
    const day = String(match[1]).padStart(2, "0");
    return `${year}-${String(month).padStart(2, "0")}-${day}`;
  };

  const patch = (changes) => {
    setDirty(true);
    setDraft((current) => ({ ...current, ...changes }));
  };

  const setModelValue = (key, value) => {
    setDirty(true);
    setDraft((current) => {
      const settings = current.model_settings || {};
      const models = settings.models || {};
      const modelId = current.selected_model_id;
      const modelValues = models[modelId] || {};
      return {
        ...current,
        ...(key === "welcome_message" ? { welcome_message: value } : {}),
        model_settings: {
          ...settings,
          models: {
            ...models,
            [modelId]: { ...modelValues, [key]: value },
          },
        },
      };
    });
  };

  const setSelectedText = (value) => {
    if (!selection) return;
    const key = selection.key;

    if (modelConfig) {
      const field = (modelConfig.fields || []).find((item) => item.domKey === key);
      if (field?.storage === "wedding") {
        if (field.key === "wedding_date") {
          const weddingDate = parseFrenchDate(value);
          if (weddingDate) patch({ wedding_date: weddingDate });
        } else {
          patch({ [field.key]: value });
        }
      } else if (field?.storage === "model") {
        setModelValue(field.key, value);
        if (field.key === "welcome_message") patch({ welcome_message: value });
      }

      for (const listField of (modelConfig.fields || []).filter((item) => item.type === "list")) {
        const escapedPrefix = String(listField.domKey).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const listMatch = new RegExp(`^${escapedPrefix}[.]([^.]+)[.]([^.]+)$`).exec(key);
        if (listMatch) {
          const list = (() => {
            const models = draft.model_settings?.models || {};
            return Array.isArray(models[draft.selected_model_id]?.[listField.key]) ? models[draft.selected_model_id][listField.key] : [];
          })();
          const rowField = (listField.rowFields || []).find((item, index) => item.key === listMatch[2] || String(index) === listMatch[2]);
          if (rowField) {
            const nextList = list.map((row) => row.id === listMatch[1] ? { ...row, [rowField.key]: value } : row);
            setModelValue(listField.key, nextList);
          }
        }
      }

      const scheduleMatch = /^programme\.([^.]+)\.(time|title|description)$/.exec(key);
      if (scheduleMatch) {
        const schedule = (draft.schedule || []).map((row) => row.id === scheduleMatch[1] ? { ...row, [scheduleMatch[2]]: value } : row);
        patch({ schedule });
      }

      setSelection((current) => current ? { ...current, text: value, value } : current);
      return;
    }
    if (key === "c.names" || key === "c.partnerOne" || key === "c.partnerTwo" || key === "c.n1" || key === "c.n2") {
      if (key === "c.names") {
        const parts = value.split(/\s*&\s*|\s+et\s+/i);
        if (parts.length >= 2) patch({ partner_one: parts[0].trim(), partner_two: parts.slice(1).join(" & ").trim() });
      } else if (key === "c.partnerOne" || key === "c.n1") {
        patch({ partner_one: value });
      } else if (key === "c.partnerTwo" || key === "c.n2") {
        patch({ partner_two: value });
      }
    }
    if (key === "c.dateCaps" || key === "c.date") {
      const weddingDate = parseFrenchDate(value);
      if (weddingDate) patch({ wedding_date: weddingDate });
    }
    if (key === "c.venue") patch({ venue_name: value });
    if (key === "c.cityLine" || key === "c.city") patch({ venue_city: value });
    if (key === "c.address") patch({ venue_address: value });
    if (key === "c.hours" || key === "c.time") patch({ ceremony_time: value });
    if (key === "c.rsvpBy") {
      const rsvpDate = parseFrenchDate(value);
      if (rsvpDate) patch({ rsvp_deadline: rsvpDate });
    }
    if (key === "nousNousMarions") patch({ invitation_title: value });
    if (key === "ouverture.indice") patch({ model_settings: { ...(draft.model_settings || {}), opening_hint: value } });
    if (key === "ouverture.bouton") patch({ model_settings: { ...(draft.model_settings || {}), opening_button: value } });
    if (key === "transport.texte") patch({ model_settings: { ...(draft.model_settings || {}), transport: value } });
    if (key === "cadeau.texte") patch({ model_settings: { ...(draft.model_settings || {}), gift: value } });
    if (key === "dressCode.tenue") patch({ dress_code: value });
    if (key === "dressCode.precisions") patch({ dress_code_note: value });
    if (key === "dressCode.consigne") patch({ model_settings: { ...(draft.model_settings || {}), dress_consigne: value } });
    if (/^programme\.\d+\.[12]$/.test(key)) {
      const [, indexText, fieldText] = key.split(".");
      const index = Number(indexText);
      const field = fieldText === "1" ? "title" : "description";
      const schedule = (draft.schedule || []).map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row);
      patch({ schedule });
    }
    if (/^programme\.\d+\.0$/.test(key)) {
      const index = Number(key.split(".")[1]);
      const schedule = (draft.schedule || []).map((row, rowIndex) => rowIndex === index ? { ...row, time: value } : row);
      patch({ schedule });
    }

    setDirty(true);
    setDraft((current) => {
      const settings = current.model_settings || {};
      return {
        ...current,
        model_settings: {
          ...settings,
          custom_texts: { ...(settings.custom_texts || {}), [key]: value },
        },
      };
    });
    setSelection((current) => current ? { ...current, text: value, value } : current);
  };

  const setSelectedPhoto = (photoKey, file) => {
    const normalizedPhotoKey = photoKey === "venue_photo" ? "photo-lieu.jpg" : photoKey;
    const settings = draft.model_settings || {};
    const photos = { ...(settings.photos || {}) };
    if (!file) {
      delete photos[normalizedPhotoKey];
      delete photos[photoKey];
      patch({ model_settings: { ...settings, photos } });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La photo doit faire 5 Mo maximum.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => patch({
      model_settings: {
        ...settings,
        photos: {
          ...photos,
          [normalizedPhotoKey]: reader.result,
          ...(photoKey === "venue_photo" ? { "photo-lieu.jpg": reader.result } : {}),
        },
      },
    });
    reader.readAsDataURL(file);
  };

  const resetSelectionStyle = () => {
    if (!selection) return;
    const settings = draft.model_settings || {};
    const elements = { ...(settings.elements || {}) };
    delete elements[selection.key];
    patch({ model_settings: { ...settings, elements } });
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const payload = {};
      for (const key of EDITABLE) payload[key] = draft[key];
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}`, { method: "PATCH", body: payload });
      await reload();
      setDirty(false);
      toast.success("Faire-part enregistré");
    } catch {
      toast.error("L'enregistrement a échoué");
    } finally {
      setSaving(false);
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
      <div className="sticky top-0 z-30 -mx-5 border-b border-border/60 bg-background/95 px-5 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:px-0 sm:py-0 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-[24px]">Personnaliser le faire-part</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {dirty ? "Modifications visibles immédiatement · En attente d’enregistrement." : "L'aperçu se met à jour au fur et à mesure. Pensez à enregistrer."}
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
          <Button onClick={save} disabled={saving || !dirty} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-10">
        <div className="order-2 space-y-6 lg:order-1 lg:space-y-10">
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

          {modelConfig ? (
            <section>
              <h3 className="font-heading text-[19px]">Contenu</h3>
              <div className="mt-4">
                <ModelConfigEditor
                  modelId={draft.selected_model_id}
                  draft={draft}
                  onWeddingChange={(key, value) => patch({ [key]: value })}
                  onModelChange={setModelValue}
                />
              </div>
            </section>
          ) : (
          <>
          <section>
            <h3 className="font-heading text-[19px]">Programme</h3>
            <div className="mt-4">
              <ProgrammeEditor
                schedule={draft.schedule}
                onChange={(schedule) => patch({ schedule })}
              />
            </div>
          </section>

          <section>
            <h3 className="font-heading text-[19px]">Sections visibles</h3>
            <div className="mt-4 space-y-3 rounded-sm border border-border p-4">
              {[
                ["transport", "Transport"],
                ["gift", "Cadeau / formule"],
                ["photo", "Photo"],
              ].map(([key, label]) => {
                const hidden = draft.model_settings?.hidden_sections || [];
                const checked = !hidden.includes(key);
                return (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <span className="text-[12px] text-foreground">{label}</span>
                    <Switch
                      checked={checked}
                      onCheckedChange={(visible) => {
                        const settings = draft.model_settings || {};
                        const currentHidden = settings.hidden_sections || [];
                        const nextHidden = visible
                          ? currentHidden.filter((item) => item !== key)
                          : [...new Set([...currentHidden, key])];
                        patch({ model_settings: { ...settings, hidden_sections: nextHidden } });
                      }}
                      aria-label={`Afficher ${label}`}
                    />
                  </div>
                );
              })}
            </div>
          </section>
          </>
          )}

          {canManageRsvp && (
            <section>
              <h3 className="font-heading text-[19px]">Réponses RSVP</h3>
              <div className="mt-4 space-y-1.5 rounded-sm border border-border p-4">
                <Label htmlFor="rsvp_deadline">Date limite</Label>
                <Input
                  id="rsvp_deadline"
                  type="date"
                  max={draft.wedding_date || undefined}
                  value={draft.rsvp_deadline || ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (draft.wedding_date && value && value > draft.wedding_date) {
                      toast.error("La date limite doit être avant ou égale au mariage.");
                      return;
                    }
                    patch({ rsvp_deadline: value });
                  }}
                />
              </div>
            </section>
          )}

          <section>
            <h3 className="font-heading text-[19px]">Édition directe</h3>
            <div className="mt-4">
              <ContextEditor
                selection={selection ? { ...selection, value: selection.value ?? selection.text, onTextChange: setSelectedText } : null}
                draft={draft}
                onChange={patch}
                onReset={resetSelectionStyle}
                onPhoto={setSelectedPhoto}
                onAddressChange={(address) => patch({ venue_address: address })}
              />
            </div>
          </section>

        </div>

        <div className="order-1 lg:sticky lg:top-24 lg:order-2 lg:self-start">
          <p className="label-caps">Aperçu</p>
          <div className="mx-auto mt-3 w-full max-w-[240px]">
            <SelectedModelPreview wedding={draft} rsvpEnabled={canManageRsvp} phoneFrame onSelection={(item) => setSelection({
              key: item.key,
              text: item.text,
              value: item.text,
            })} />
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