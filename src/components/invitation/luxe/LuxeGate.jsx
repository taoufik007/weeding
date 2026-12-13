import { useEffect, useRef, useState } from "react";
import LuxeSeal from "@/components/invitation/luxe/LuxeSeal";
import { cn } from "@/lib/utils";

export default function LuxeGate({ names, dateLabel, monogram, colors, onDone }) {
  const [trembling, setTrembling] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const timers = useRef([]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const breakSeal = () => {
    if (open || trembling) return;
    setTrembling(true);
    timers.current.push(setTimeout(() => setOpen(true), 620));
    timers.current.push(setTimeout(() => setClosing(true), 3600));
    timers.current.push(setTimeout(() => onDone(), 4700));
  };

  return (
    <div
      className={cn("luxe-gate", open && "is-open", closing && "is-closing", trembling && "luxe-tremble")}
      onClick={breakSeal}
      role="button"
      tabIndex={0}
      aria-label="Brisez le sceau pour ouvrir le faire-part"
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") breakSeal();
      }}
    >
      <div className="luxe-gate-inside">
        <p className="luxe-gate-names luxe-script">{names}</p>
        <p className="luxe-caps mt-2 text-[13px]" style={{ color: colors.accent }}>
          {dateLabel}
        </p>
      </div>

      <div className="luxe-door luxe-door-l">
        <div className="luxe-seal-half">
          <LuxeSeal monogram={monogram} colors={colors} className="h-full w-full" />
        </div>
      </div>
      <div className="luxe-door luxe-door-r">
        <div className="luxe-seal-half">
          <LuxeSeal monogram={monogram} colors={colors} className="h-full w-full" />
        </div>
      </div>

      <p className="luxe-hint luxe-sans text-[10px]" style={{ color: colors.accent }}>
        Brisez le sceau
      </p>
    </div>
  );
}