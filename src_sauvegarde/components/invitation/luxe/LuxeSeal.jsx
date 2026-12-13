import { cn } from "@/lib/utils";

export default function LuxeSeal({ monogram, colors, className }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("block", className)} aria-hidden="true">
      <circle cx="100" cy="100" r="68" fill={colors.accent} />
      <circle cx="100" cy="100" r="60" fill="none" stroke={colors.paper} strokeOpacity="0.4" strokeWidth="2" />
      <circle cx="100" cy="100" r="49" fill="none" stroke={colors.paper} strokeOpacity="0.85" strokeWidth="3.5" />
      <circle cx="100" cy="100" r="42" fill="none" stroke={colors.paper} strokeOpacity="0.5" strokeWidth="1.4" />
      <text
        x="100"
        y="118"
        textAnchor="middle"
        fontFamily="'Pinyon Script', cursive"
        fontSize="56"
        fill={colors.paper}
      >
        {monogram}
      </text>
    </svg>
  );
}