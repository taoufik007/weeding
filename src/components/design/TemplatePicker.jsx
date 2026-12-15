import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { TEMPLATES } from "@/lib/templates";
import { REGISTRATION_MODELS } from "@/lib/registration-catalog";
import InvitationPreview from "@/components/invitation/InvitationPreview";

export default function TemplatePicker({ wedding, value, onSelect }) {
  const selectedModel = REGISTRATION_MODELS.find((model) => model.id === wedding?.selected_model_id);
  const templates = selectedModel
    ? TEMPLATES.filter((template) => template.id === selectedModel.templateId)
    : TEMPLATES;

  return (
    <div>
      {selectedModel && (
        <div className="mb-3 flex items-center gap-2 rounded-sm border border-accent/30 bg-accent/5 px-3 py-2.5">
          <Lock className="h-3.5 w-3.5 text-accent" strokeWidth={1.8} />
          <p className="text-[12px] text-muted-foreground">
            Modèle inclus dans votre pack : <span className="font-medium text-foreground">{selectedModel.name}</span>
          </p>
        </div>
      )}
      <div className={selectedModel ? "grid max-w-[220px] grid-cols-1 gap-3" : "grid grid-cols-2 gap-3 sm:grid-cols-3"}>
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          disabled={Boolean(selectedModel)}
          onClick={() => onSelect(template)}
          className={cn(
            "overflow-hidden rounded-sm border text-left transition-colors",
            selectedModel ? "cursor-default" : "",
            value === template.id
              ? "border-foreground ring-1 ring-foreground"
              : "border-border hover:border-foreground/30",
          )}
        >
          <div className="aspect-[3/4] w-full overflow-hidden bg-white">
            {selectedModel ? (
              <iframe
                title={selectedModel.name}
                src={selectedModel.src}
                className="pointer-events-none h-full w-full border-0"
                tabIndex={-1}
              />
            ) : (
              <InvitationPreview wedding={{ ...wedding, theme: template.theme }} compact />
            )}
          </div>
          <div className="border-t border-border px-2.5 py-2">
            <p className="text-[12px] leading-tight">{selectedModel?.name || template.name}</p>
          </div>
        </button>
      ))}
      </div>
    </div>
  );
}