import { useState } from "react";
import LuxeArt, { LuxeLeaves } from "@/components/invitation/luxe/LuxeAtmosphere";
import LuxeCard from "@/components/invitation/luxe/LuxeCard";
import LuxeCountdown from "@/components/invitation/luxe/LuxeCountdown";
import LuxeGate from "@/components/invitation/luxe/LuxeGate";
import LuxeSchedule from "@/components/invitation/luxe/LuxeSchedule";
import LuxeSeal from "@/components/invitation/luxe/LuxeSeal";
import LuxeSection from "@/components/invitation/luxe/LuxeSection";
import {
  itineraryUrl,
  longDate,
  luxePalette,
  monogram,
  romanDate,
} from "@/components/invitation/luxe/palette";

const DEFAULT_MESSAGE =
  "Nous avons l'immense joie de vous convier à célébrer notre union, entourés de celles et ceux qui comptent le plus pour nous.";

export default function LuxeInvitation({
  wedding,
  guestName,
  compact = false,
  preview = false,
  withGate = false,
  children,
}) {
  const palette = luxePalette(wedding?.theme);
  const [showGate, setShowGate] = useState(withGate);
  const [opened, setOpened] = useState(!withGate);
  const [gateKey, setGateKey] = useState(0);

  const names =
    [wedding?.partner_one, wedding?.partner_two].filter(Boolean).join(" & ") || "Camille & Adrien";
  const schedule = (Array.isArray(wedding?.schedule) ? wedding.schedule : []).filter(
    (moment) => moment && (moment.title || moment.time),
  );
  const message = wedding?.welcome_message || DEFAULT_MESSAGE;
  const address = [wedding?.venue_address, wedding?.venue_city].filter(Boolean).join(", ");
  const dressCode = [wedding?.dress_code, wedding?.dress_code_note].filter(Boolean).join(" — ");
  const maps = itineraryUrl(wedding);
  const dateLabel = longDate(wedding?.wedding_date);
  const initials = monogram(wedding);

  const reopen = () => {
    setOpened(false);
    setGateKey((key) => key + 1);
    setShowGate(true);
    window.scrollTo({ top: 0 });
  };

  if (compact) {
    return (
      <div
        className="luxe-page invite-card relative flex h-full w-full items-center justify-center p-3"
        style={palette.vars}
      >
        <LuxeArt inline />
        <div className="luxe-card luxe-card--arch luxe-card--mini relative z-[1] flex h-full w-full flex-col items-center justify-center">
          <LuxeSeal monogram={initials} colors={palette} className="w-[19%]" />
          <p className="luxe-script mt-2 leading-none" style={{ fontSize: "clamp(15px, 21cqw, 32px)" }}>
            {names}
          </p>
          {dateLabel ? (
            <p
              className="luxe-caps mt-2 leading-tight"
              style={{ fontSize: "clamp(6px, 4cqw, 9px)", color: palette.accent }}
            >
              {dateLabel}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        preview ? "luxe-page luxe-page--preview invite-card relative w-full" : "luxe-page invite-card relative w-full"
      }
      style={palette.vars}
    >
      <LuxeArt inline={preview} />

      {showGate ? (
        <LuxeGate
          key={gateKey}
          names={names}
          dateLabel={romanDate(wedding?.wedding_date)}
          monogram={initials}
          colors={palette}
          onDone={() => {
            setShowGate(false);
            setOpened(true);
          }}
        />
      ) : null}

      {!preview && opened ? <LuxeLeaves /> : null}

      <main className="luxe-main">
        <LuxeSection>
          <LuxeCard arch>
            <LuxeSeal monogram={initials} colors={palette} className="mx-auto w-16" />
            {guestName ? (
              <p className="luxe-sans mt-4 text-[9.5px] opacity-60">Pour {guestName}</p>
            ) : null}
            <h1 className="luxe-names luxe-script mt-3">
              {wedding?.partner_one || "Camille"}
              <i className="luxe-et">et</i>
              {wedding?.partner_two || "Adrien"}
            </h1>
            {dateLabel ? (
              <p className="luxe-caps mt-4 text-[12px]" style={{ color: palette.accent }}>
                {dateLabel}
              </p>
            ) : null}
            <LuxeCountdown wedding={wedding} />
          </LuxeCard>
        </LuxeSection>

        <LuxeSection>
          <LuxeCard>
            <h2 className="luxe-h2">Notre histoire</h2>
            <p className="luxe-lead mx-auto mt-5 max-w-[46ch]">{message}</p>
          </LuxeCard>
        </LuxeSection>

        {schedule.length > 0 ? (
          <LuxeSection>
            <LuxeCard>
              <h2 className="luxe-h2">Le programme</h2>
              <div className="mt-4 text-left">
                <LuxeSchedule items={schedule} />
              </div>
            </LuxeCard>
          </LuxeSection>
        ) : null}

        {wedding?.venue_name || address ? (
          <LuxeSection>
            <LuxeCard>
              <h2 className="luxe-h2">{wedding?.venue_name || "Le lieu"}</h2>
              {address || dressCode ? (
                <p className="luxe-lead mt-5">
                  {address}
                  {address && dressCode ? <br /> : null}
                  {dressCode}
                </p>
              ) : null}
              {maps ? (
                <a className="luxe-btn" href={maps} target="_blank" rel="noopener noreferrer">
                  Obtenir l'itinéraire
                </a>
              ) : null}
            </LuxeCard>
          </LuxeSection>
        ) : null}

        {children ? (
          <LuxeSection>
            <LuxeCard>
              <h2 className="luxe-h2">Votre présence</h2>
              {wedding?.rsvp_deadline ? (
                <p className="luxe-lead mt-4 text-[15px]">
                  Merci de nous faire part de votre réponse avant le{" "}
                  {longDate(wedding.rsvp_deadline).toLowerCase()}.
                </p>
              ) : null}
              <div className="mt-6 text-left">{children}</div>
            </LuxeCard>
          </LuxeSection>
        ) : null}
      </main>

      <footer className="relative z-[1] px-5 pb-16 pt-4 text-center">
        <p className="luxe-script text-[40px] leading-none">{names}</p>
        {dateLabel ? (
          <p className="luxe-sans mt-2 text-[9px]" style={{ color: palette.accent }}>
            {dateLabel}
          </p>
        ) : null}
        {withGate ? (
          <button type="button" onClick={reopen} className="luxe-btn">
            Rouvrir les portes
          </button>
        ) : null}
      </footer>
    </div>
  );
}