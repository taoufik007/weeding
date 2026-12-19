import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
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
  const fields = (config.fields || []).filter((field) => !["schedule", "list"].includes(field.type));

  const updateField = (field, value) => {
    if (field.storage === "wedding") {
      onWeddingChange(field.key, value);
      return;
    }
    onModelChange(field.key, value);
  };

  const scheduleField = (config.fields || []).find((field) => field.type === "schedule");
  const listFields = (config.fields || []).filter((field) => field.type === "list");
  const schedule = Array.isArray(draft.schedule) ? draft.schedule : [];

  const updateSchedule = (index, key, value) => {
    onWeddingChange("schedule", schedule.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
  };

  const removeScheduleRow = (index) => {
    onWeddingChange("schedule", schedule.filter((_, rowIndex) => rowIndex !== index));
  };

  const moveScheduleRow = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= schedule.length) return;
    const next = [...schedule];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    onWeddingChange("schedule", next);
  };

  const clearSchedule = () => {
    onWeddingChange("schedule", []);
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
    return Object.prototype.hasOwnProperty.call(field, "default") ? field.default : "";
  };

  const orderedSections = Object.entries(sections);

  return (
    <div className="space-y-6">
      {orderedSections.map(([sectionKey, section]) => {
        const sectionFields = fields.filter((field) => field.section === sectionKey);
        if (sectionKey === "programme" && scheduleField) {
          sectionFields.push(scheduleField);
        }
        listFields.filter((field) => field.section === sectionKey).forEach((field) => sectionFields.push(field));
        if (sectionFields.length === 0) return null;

        return (
          <section key={sectionKey}>
            <h4 className="label-caps">{section.label}</h4>
            <div className="mt-3 space-y-4">
              {sectionFields.map((field) => {
                if (field.type === "list") {
                  const list = (() => {
                    const models = draft.model_settings?.models || {};
                    const modelValues = models[modelId] || {};
                    return Array.isArray(modelValues[field.key]) ? modelValues[field.key] : [];
                  })();
                  const updateList = (index, key, value) => {
                    onModelChange(field.key, list.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
                  };
                  const removeListRow = (index) => {
                    onModelChange(field.key, list.filter((_, rowIndex) => rowIndex !== index));
                  };
                  const addListRow = () => {
                    if (list.length >= (field.maxItems || 40)) return;
                    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `row-${Date.now()}`;
                    const emptyRow = { id };
                    (field.rowFields || []).forEach((rowField) => { emptyRow[rowField.key] = ""; });
                    onModelChange(field.key, [...list, emptyRow]);
                  };

                  return (
                    <div key={field.key} className="space-y-3">
                      {list.map((row, index) => (
                        <div key={row.id || `${field.key}-${index}`} className="rounded-sm border border-border p-3">
                          <div className="flex items-start gap-2">
                            <div className="min-w-0 flex-1 space-y-2">
                              {(field.rowFields || []).map((rowField, rowFieldIndex) => (
                                <div key={rowField.key} className="space-y-1">
                                  <Label htmlFor={`${field.key}-${row.id || index}-${rowField.key}`}>{rowField.label}</Label>
                                  {rowFieldIndex === 2 ? (
                                    <Textarea
                                      id={`${field.key}-${row.id || index}-${rowField.key}`}
                                      className="min-h-16"
                                      value={row[rowField.key] || ""}
                                      maxLength={rowField.maxLength}
                                      onChange={(event) => updateList(index, rowField.key, event.target.value)}
                                    />
                                  ) : (
                                    <Input
                                      id={`${field.key}-${row.id || index}-${rowField.key}`}
                                      value={row[rowField.key] || ""}
                                      maxLength={rowField.maxLength}
                                      onChange={(event) => updateList(index, rowField.key, event.target.value)}
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeListRow(index)}
                              className="mt-6 shrink-0 text-muted-foreground hover:text-destructive"
                              aria-label="Supprimer cette ligne"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {list.length === 0 && <p className="text-[12px] text-muted-foreground">Aucune ligne.</p>}
                      {list.length < (field.maxItems || 40) && (
                        <button
                          type="button"
                          onClick={addListRow}
                          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border px-3 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground"
                        >
                          <Plus className="h-3.5 w-3.5" /> Ajouter une ligne
                        </button>
                      )}
                    </div>
                  );
                }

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
                            <div className="mt-1 flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveScheduleRow(index, -1)}
                                disabled={index === 0}
                                className="rounded-sm border border-border p-1.5 text-muted-foreground disabled:opacity-30"
                                aria-label="Monter ce moment"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveScheduleRow(index, 1)}
                                disabled={index === schedule.length - 1}
                                className="rounded-sm border border-border p-1.5 text-muted-foreground disabled:opacity-30"
                                aria-label="Descendre ce moment"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeScheduleRow(index)}
                                className="rounded-sm border border-border p-1.5 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                                aria-label="Supprimer ce moment"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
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
                        <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={addScheduleRow}
                          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border px-3 text-[11.5px] uppercase tracking-[0.1em] text-muted-foreground"
                        >
                          <Plus className="h-3.5 w-3.5" /> Ajouter un moment
                        </button>
                        {schedule.length > 0 && (
                          <button
                            type="button"
                            onClick={clearSchedule}
                            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-destructive/30 px-3 text-[11.5px] uppercase tracking-[0.1em] text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Tout supprimer
                          </button>
                        )}
                        </div>
                      )}
                    </div>
                  );
                }

                const value = getFieldValue(field);
                const tooLong = typeof value === "string" && value.length > field.maxLength;
                const invalidIban = field.type === "iban"
                  && value
                  && (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(String(value).replace(/\s/g, "")) || String(value).replace(/\s/g, "").length > 34);

                return (
                  <div key={field.key} className="space-y-1.5" dir={field.direction || undefined} lang={field.language || undefined}>
                    <Label htmlFor={`config-${field.key}`}>{field.label}{field.required ? " *" : ""}</Label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={`config-${field.key}`}
                        value={value}
                        maxLength={field.maxLength}
                        onChange={(event) => updateField(field, event.target.value)}
                      />
                    ) : field.type === "iban" ? (
                      <Input
                        id={`config-${field.key}`}
                        value={value}
                        maxLength={field.maxLength}
                        onChange={(event) => updateField(field, event.target.value.replace(/\s/g, "").toUpperCase())}
                        placeholder="FR761234..."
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
                    {invalidIban && (
                      <p className="text-[11px] text-amber-700">Ancien IBAN invalide. Il reste conservé jusqu'à sa correction.</p>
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
