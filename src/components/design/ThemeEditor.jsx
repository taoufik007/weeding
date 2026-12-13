import { FONT_OPTIONS, LAYOUT_OPTIONS } from "@/lib/templates";
import { cn } from "@/lib/utils";

const COLOR_FIELDS = [
  { key: "bg", label: "Fond" },
  { key: "ink", label: "Texte" },
  { key: "accent", label: "Accent" },
];

export default function ThemeEditor({ theme, onChange }) {
  const colors = theme.colors || {};
  const setColor = (key, value) =>
    onChange({ ...theme, colors: { ...colors, [key]: value } });

  return (
    <div className="space-y-6">
      <div>
        <p className="label-caps">Couleurs</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {COLOR_FIELDS.map((field) => (
            <label
              key={field.key}
              className="flex cursor-pointer items-center gap-2 rounded-sm border border-border px-2.5 py-2 transition-colors hover:border-foreground/30"
            >
              <span
                className="h-6 w-6 shrink-0 rounded-full border border-black/10"
                style={{ background: colors[field.key] }}
              />
              <span className="min-w-0">
                <span className="block text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {field.label}
                </span>
                <span className="block truncate text-[11px]">{colors[field.key]}</span>
              </span>
              <input
                type="color"
                value={colors[field.key] || "#ffffff"}
                onChange={(event) => setColor(field.key, event.target.value)}
                className="sr-only"
                aria-label={`Couleur ${field.label}`}
              />
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="label-caps">Typographie</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {FONT_OPTIONS.map((font) => (
            <button
              key={font.id}
              type="button"
              onClick={() => onChange({ ...theme, font: font.id })}
              style={{ fontFamily: font.display }}
              className={cn(
                "rounded-sm border px-3 py-2 text-[15px] transition-colors",
                theme.font === font.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:border-foreground/30",
              )}
            >
              {font.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label-caps">Disposition</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LAYOUT_OPTIONS.map((layout) => (
            <button
              key={layout.id}
              type="button"
              onClick={() => onChange({ ...theme, layout: layout.id })}
              className={cn(
                "rounded-sm border px-3 py-2 text-[11.5px] uppercase tracking-[0.1em] transition-colors",
                theme.layout === layout.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {layout.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}