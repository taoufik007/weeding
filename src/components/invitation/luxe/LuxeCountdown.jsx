import { useEffect, useState } from "react";
import { ceremonyMoment } from "@/components/invitation/luxe/palette";

const UNITS = [
  ["JOURS", 86400000],
  ["HEURES", 3600000],
  ["MIN", 60000],
  ["SEC", 1000],
];

const remaining = (target) => {
  const diff = Math.max(0, target - Date.now());
  return [
    Math.floor(diff / 86400000),
    Math.floor(diff / 3600000) % 24,
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60,
  ];
};

export default function LuxeCountdown({ wedding }) {
  const target = ceremonyMoment(wedding);
  const [values, setValues] = useState(null);

  useEffect(() => {
    if (!target) return;
    setValues(remaining(target.getTime()));
    const interval = setInterval(() => setValues(remaining(target.getTime())), 1000);
    return () => clearInterval(interval);
  }, [target?.getTime()]);

  if (!target || !values || values.every((value) => value === 0)) return null;

  return (
    <div className="luxe-count">
      {UNITS.map(([label], index) => (
        <div key={label}>
          <b>{String(values[index]).padStart(2, "0")}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}