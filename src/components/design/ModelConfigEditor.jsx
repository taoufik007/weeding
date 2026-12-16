import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ModelConfigEditor({ modelId, draft, onWeddingChange, onModelChange }) {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    if (!modelId) return;
    let active = true;
    fetch(`/modeles/${modelId}/config.json`)
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (active) setConfig(value); })
      .catch(() => { if (active) setConfig(null); });
    return () => { active = false; };
  }, [modelId]);

  if (!config) return null;

  const sections = config.sections || {};
  const fields = (config.fields || []).filter((field) => field.type !== "schedule");

  const updateField = (field, value) => {
    if (field.storage === "wedding") {
      onWeddingChange(field.key, value);
      return;
    }
    onModelChange(field.key, value);
  };

  const scheduleField = (config.fields || []).find((field) => field.type === "schedule");
  const schedule = Array.isArray(draft.schedule) ? draft.schedule : [];

  const updateSchedule = (index, key, value) => {
    onWeddingChange("schedule", schedule.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
  };

  const removeScheduleRow = (index) => {
    onWeddingChange("schedule", schedule.filter((_, rowIndex) => rowIndex !== index));
  };

  const addScheduleRow = () => {
    if (schedule.length >= (scheduleField?.maxItems || 40)) return;
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `row-${Date.now()}`;
    onWeddingChange("schedule", [...schedule, { id, time: "", title: "", description: "" }]);
  };

  const getFieldValue = (field) => {
    if (field.storage === "wedding") return draft[field.key] || "";
    const models = draft.model_settings?.models || {};
    const modelValues = models[modelId] || {};
    if (Object.prototype.hasOwnProperty.call(modelValues, field.key)) return modelValues[field.key] || "";

    const legacy = draft.model_settings || {};
    for (const legacyKey of field.legacyModelKeys || []) {
      if (Object.prototype.hasOwnProperty.call(legacy, legacyKey)) return legacy[legacyKey] || "";
    }
    if (field.domKey && legacy.custom_texts && Object.prototype.hasOwnProperty.call(legacy.custom_texts, field.domKey)) {
      return legacy.custom_texts[field.domKey] || "";
    }
    return "";
  };

  const orderedSections = Object.entries(sections);

  return (
    <div className="space-y-6">
      {orderedSections.map(([sectionKey, section]) => {
        const sectionFields = fields.filter((field) => field.section === sectionKey);
        if (sectionKey === "programme" && scheduleField) {
          sectionFields.push(scheduleField);
        }
        if (sectionFields.length === 0) return null;

        return (
          <section key={sectionKey}>
            <h4 className="label-caps">{section.label}</h4>
            <div className="mt-3 space-y-4">
              {sectionFields.map((field) => {
                if (field.type === "schedule") {
                  return (
                    <div key={field.key} className="space-y-3">
                      {schedule.map((row, index) => (
                        <div key={row.id || `${index}-${row.title}`} className="rounded-sm border border-border p-3">
                          <div className="flex items-start gap-2">
                            <div className="w-24 shrink-0">
                              <Label htmlFor={`${field.key}-time-${row.id || index}`}>Heure</Label>
                              <Input
                                id={`${field.key}-time-${row.id || index}`}
                                className="mt-1 h-8"
                                value={row.time || ""}
                                maxLength={40}
                                onChange={(event) => updateSchedule(index, "time", event.target.value)}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <Label htmlFor={`${field.key}-title-${row.id || index}`}>Moment</Label>
                              <Input
                                id={`${field.key}-title-${row.id || index}`}
                                className="mt-1 h-8"
                                value={row.title || ""}
                                maxLength={120}
                                onChange={(event) => updateSchedule(index, "title", event.target.value)}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeScheduleRow(index)}
                              className="mt-6 shrink-0 text-muted-foreground hover:text-destructive"
                              aria-label="Supprimer ce moment"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <Textarea
                            className="mt-2 min-h-16"
                            value={row.description || ""}
                            maxLength={500}
                            onChange={(event) => updateSchedule(index, "description", event.target.value)}
                          />
                          {String(row.description || "").length > 500 && (
                            <p className="mt-1 text-[11px] text-amber-700">Texte ancien trop long: 500 caractères maximum.</p>
                          )}
                        </div>
                      ))}
                      {schedule.length === 0 && (
                        <p className="text-[12px] text-muted-foreground">Aucun moment dans le programme.</p>
                      )}
                      {schedule.length < (field.maxItems || 40) && (
                        <button
                          type="button"
                          onClick={addScheduleRow}
                          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border px-3 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground"
                        >
                          <Plus className="h-3.5 w-3.5" /> Ajouter un moment
                        </button>
                      )}
                    </div>
                  );
                }

                const value = getFieldValue(field);
                const tooLong = typeof value === "string" && value.length > field.maxLength;

                return (
                  <div key={field.key} className="space-y-1.5">
                    <Label htmlFor={`config-${field.key}`}>{field.label}{field.required ? " *" : ""}</Label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={`config-${field.key}`}
                        value={value}
                        maxLength={field.maxLength}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    ) : (
                      <Input
                        id={`config-${field.key}`}
                        type={field.type === "date" ? "date" : "text"}
                        value={value}
                        maxLength={field.maxLength}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    )}
                    {tooLong && (
                      <p className="text-[11px] text-amber-700">
                        Ancien texte trop long: {field.maxLength} caractères maximum. Modifiez-le pour respecter la limite.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
