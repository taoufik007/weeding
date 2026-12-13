const MONTHS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

const HEX = /^#[0-9a-fA-F]{6}$/;

const safe = (value, fallback) => (typeof value === "string" && HEX.test(value) ? value : fallback);

const channels = (color) => [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));

const hex = (rgb) =>
  `#${rgb.map((value) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0")).join("")}`;

export const fade = (color, alpha) => `${safe(color, "#000000")}${alpha}`;

const mix = (from, to, weight) => {
  const a = channels(from);
  const b = channels(to);
  return hex(a.map((value, index) => value + (b[index] - value) * weight));
};

const luminance = (color) => {
  const [r, g, b] = channels(color).map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Palette « Ivoire & Or » : dérivée du thème, adaptée aux fonds clairs et sombres. */
export function luxePalette(theme) {
  const bg = safe(theme?.colors?.bg, "#F4F1EA");
  const ink = safe(theme?.colors?.ink, "#1A1A1A");
  const accent = safe(theme?.colors?.accent, "#B89A5C");
  const dark = luminance(bg) < 0.4;

  const paper = dark ? mix(bg, "#ffffff", 0.09) : mix(bg, "#ffffff", 0.62);
  const gate = dark ? mix(bg, "#ffffff", 0.05) : mix(bg, "#ffffff", 0.22);
  const gateEdge = dark ? mix(bg, "#000000", 0.4) : mix(bg, "#b8a98f", 0.35);

  return {
    bg,
    ink,
    accent,
    paper,
    dark,
    line: fade(accent, "59"),
    lineStrong: fade(accent, "a6"),
    hair: fade(ink, "1f"),
    vars: {
      "--lx-bg": bg,
      "--lx-ink": ink,
      "--lx-accent": accent,
      "--lx-paper": paper,
      "--lx-line": fade(accent, "59"),
      "--lx-line2": fade(ink, "1a"),
      "--lx-gate": gate,
      "--lx-gate-edge": gateEdge,
    },
  };
}

const ROMAN = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

const toRoman = (value) => {
  let rest = value;
  let out = "";
  for (const [amount, symbol] of ROMAN) {
    while (rest >= amount) {
      out += symbol;
      rest -= amount;
    }
  }
  return out;
};

const parseDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).split("-").map(Number);
  if (!year || !month || !day) return null;
  return { year, month, day };
};

/** « Le 20 Juin MMXXVII » */
export const romanDate = (value) => {
  const date = parseDate(value);
  if (!date) return "";
  return `Le ${date.day} ${MONTHS[date.month - 1]} ${toRoman(date.year)}`;
};

/** « 20 Juin 2027 » */
export const longDate = (value) => {
  const date = parseDate(value);
  if (!date) return "";
  return `${date.day} ${MONTHS[date.month - 1]} ${date.year}`;
};

/** Date du jour J, à l'heure de la cérémonie (16h00 par défaut). */
export const ceremonyMoment = (wedding) => {
  const date = parseDate(wedding?.wedding_date);
  if (!date) return null;
  const hours = Number((/(\d{1,2})/.exec(wedding?.ceremony_time || "") || [])[1]);
  const moment = new Date(
    date.year,
    date.month - 1,
    date.day,
    Number.isFinite(hours) ? hours : 16,
    0,
    0,
  );
  return Number.isNaN(moment.getTime()) ? null : moment;
};

export const monogram = (wedding) => {
  const one = (wedding?.partner_one || "").trim().charAt(0).toUpperCase();
  const two = (wedding?.partner_two || "").trim().charAt(0).toUpperCase();
  return one && two ? `${one} & ${two}` : "";
};

export const itineraryUrl = (wedding) => {
  const query = [wedding?.venue_name, wedding?.venue_address, wedding?.venue_city]
    .filter(Boolean)
    .join(", ");
  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : "";
};