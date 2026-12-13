export default function StatTile({ label, value, hint, tone = "default" }) {
  return (
    <div className="rounded-sm border border-border bg-card px-4 py-4">
      <p className="text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p
        className={`mt-2 font-display text-[26px] leading-none ${
          tone === "accent" ? "text-accent" : "text-foreground"
        }`}
      >
        {value}
      </p>
      {hint && <p className="mt-1.5 text-[11.5px] text-muted-foreground">{hint}</p>}
    </div>
  );
}