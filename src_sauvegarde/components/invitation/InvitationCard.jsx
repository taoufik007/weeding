import { fontDisplay } from "@/lib/templates";
import { Image } from "@/components/ui/image";

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

export function formatWeddingDate(date) {
  if (!date) return "";
  const parts = String(date).split("-");
  if (parts.length !== 3) return date;
  const [y, m, d] = parts.map(Number);
  if (!y || !m || !d) return date;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export default function InvitationCard({ wedding, guestName, compact = false }) {
  const theme = wedding?.theme || {};
  const colors = theme.colors || { bg: "#FAF6EF", ink: "#221F1B", accent: "#B14E29" };
  const disp = fontDisplay(theme.font);
  const layout = theme.layout || "center";

  const names = [wedding?.partner_one, wedding?.partner_two].filter(Boolean).join(" & ") || "Camille & Adrien";
  const dateLabel = formatWeddingDate(wedding?.wedding_date) || "12 juin 2027";
  const time = wedding?.ceremony_time || "";
  const venue = [wedding?.venue_name, wedding?.venue_city].filter(Boolean).join(" · ");
  const intro = wedding?.invitation_title || "Nous nous marions";
  const message =
    wedding?.welcome_message ||
    "Entourés de ceux que nous aimons, nous célébrerons notre union et serions heureux de vous compter parmi nous.";
  const closing = wedding?.closing_message || "Votre présence est notre plus beau cadeau.";

  const scale = compact ? "text-[9px]" : "text-[11px] sm:text-[12px]";
  const nameSize = compact
    ? "text-[clamp(18px,7.5cqw,26px)]"
    : "text-[clamp(34px,7.4cqw,62px)]";

  const DateBlock = (
    <div className="flex flex-col items-center gap-1">
      <p className={`uppercase tracking-[0.3em] ${scale}`} style={{ color: colors.accent }}>
        {dateLabel}
      </p>
      {time && <p className={`tracking-[0.2em] ${scale} opacity-70`}>à {time}</p>}
    </div>
  );

  const VenueBlock = venue ? (
    <p className={`tracking-[0.18em] uppercase ${scale} opacity-75`}>{venue}</p>
  ) : null;

  return (
    <div
      className="invite-card relative h-full w-full overflow-hidden"
      style={{
        background: colors.bg,
        color: colors.ink,
        "--invite-display": disp,
      }}
    >
      {wedding?.cover_image && layout === "editorial" ? (
        <div className={compact ? "h-16 w-full" : "h-40 w-full sm:h-52"}>
          <Image
            src={wedding.cover_image}
            alt={`Photo de couverture de ${names}`}
            fittingType="fill"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      <div
        className={
          layout === "frame"
            ? compact
              ? "m-2 border p-3"
              : "m-4 border p-8 sm:m-6 sm:p-12"
            : compact
              ? "px-3 py-5"
              : "px-6 py-10 sm:px-12 sm:py-16"
        }
        style={layout === "frame" ? { borderColor: `${colors.ink}33` } : undefined}
      >
        <div
          className={
            layout === "editorial"
              ? "flex flex-col items-start gap-4 text-left"
              : "flex flex-col items-center gap-4 text-center"
          }
        >
          {guestName && (
            <p className={`tracking-[0.22em] uppercase ${scale}`} style={{ color: colors.accent }}>
              Pour {guestName}
            </p>
          )}

          {layout !== "frame" && (
            <span className="invite-rule" style={{ color: colors.ink }} aria-hidden="true" />
          )}

          <p className={`uppercase tracking-[0.3em] ${scale} opacity-70`}>{intro}</p>

          <h2 className={`invite-name ${nameSize}`} style={{ color: colors.ink }}>
            {names}
          </h2>

          <p
            className={`invite-body max-w-[38ch] leading-relaxed ${compact ? "text-[10px] leading-snug" : "text-[13.5px] sm:text-[14.5px]"}`}
            style={{ opacity: 0.8 }}
          >
            {message}
          </p>

          <span className="invite-rule" style={{ color: colors.accent }} aria-hidden="true" />

          {DateBlock}
          {VenueBlock}

          {!compact && (
            <p className="invite-body mt-2 text-[12.5px] italic opacity-70">{closing}</p>
          )}
        </div>
      </div>
    </div>
  );
}