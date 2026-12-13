import { cn } from "@/lib/utils";
import { TEMPLATES } from "@/lib/templates";
import InvitationPreview from "@/components/invitation/InvitationPreview";

export default function TemplatePicker({ wedding, value, onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TEMPLATES.map((template) => (
        <button
          key={template.id}
          type="button"
          onClick={() => onSelect(template)}
          className={cn(
            "overflow-hidden rounded-sm border text-left transition-colors",
            value === template.id
              ? "border-foreground ring-1 ring-foreground"
              : "border-border hover:border-foreground/30",
          )}
        >
          <div className="aspect-[3/4] w-full overflow-hidden">
            <InvitationPreview wedding={{ ...wedding, theme: template.theme }} compact />
          </div>
          <div className="border-t border-border px-2.5 py-2">
            <p className="text-[12px] leading-tight">{template.name}</p>
          </div>
        </button>
      ))}
    </div>
  );
}