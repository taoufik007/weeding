import { defaultTheme } from "@/lib/templates";

export function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function randomCode(length = 5) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const DEFAULT_WELCOME =
  "Entourés de ceux que nous aimons, nous célébrerons notre union et serions heureux de vous compter parmi nous.";

export const DEFAULT_CLOSING = "Votre présence est notre plus beau cadeau.";

export const defaultSchedule = () => [
  { time: "16h00", title: "Cérémonie", description: "Échange des vœux dans les jardins" },
  { time: "17h30", title: "Cocktail", description: "Champagne, musique et retrouvailles" },
  { time: "19h30", title: "Dîner", description: "Un repas sous les étoiles" },
  { time: "21h30", title: "Soirée", description: "Première danse et piste ouverte" },
];

export function createDefaultWedding(values = {}) {
  const one = (values.partner_one || "").trim();
  const two = (values.partner_two || "").trim();
  return {
    partner_one: one,
    partner_two: two,
    wedding_date: values.wedding_date || "",
    ceremony_time: values.ceremony_time || "16h00",
    venue_name: values.venue_name || "",
    venue_city: values.venue_city || "",
    venue_address: values.venue_address || "",
    invitation_title: values.invitation_title || "Nous nous marions",
    welcome_message: DEFAULT_WELCOME,
    closing_message: DEFAULT_CLOSING,
    schedule: defaultSchedule(),
    dress_code: "Élégance & raffinement",
    dress_code_note: "Tenue de soirée. Nous vous invitons à privilégier des teintes douces et naturelles.",
    cover_image: "",
    template_id: "edition-luxe",
    theme: defaultTheme(),
    send_mode: "digital",
    physical_format: "double",
    physical_paper: "mat",
    physical_finish: "aucune",
    physical_quantity: 60,
    rsvp_deadline: values.wedding_date || "",
    slug: `${slugify(one) || "noces"}-${slugify(two) || randomCode()}-${randomCode()}`,
    is_published: true,
  };
}

export const coupleNames = (wedding) =>
  [wedding?.partner_one, wedding?.partner_two].filter(Boolean).join(" & ") || "Votre mariage";

export const inviteUrl = (slug) =>
  typeof window === "undefined" ? "" : `${window.location.origin}/i/${slug}`;

export const STATUS_LABELS = {
  confirmed: "Présent",
  declined: "Absent",
  pending: "En attente",
};

export const SEND_MODE_LABELS = {
  digital: "Numérique",
  postal: "Courrier",
  both: "Numérique + courrier",
};

export function formatShortDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function toCsv(rows) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? "" : String(cell);
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(";"),
    )
    .join("\r\n");
}

export function guestsToCsv(guests) {
  const header = [
    "Nom",
    "Statut",
    "Convives",
    "Email",
    "Téléphone",
    "Adresse",
    "Code postal",
    "Ville",
    "Pays",
    "Message",
  ];
  const rows = guests.map((g) => [
    g.full_name,
    STATUS_LABELS[g.status] || g.status,
    g.party_size || 1,
    g.email,
    g.phone,
    g.address_line,
    g.postal_code,
    g.city,
    g.country,
    g.message,
  ]);
  return toCsv([header, ...rows]);
}

export function guestTemplateCsv() {
  const header = ["Nom", "Statut", "Convives", "Email", "Téléphone", "Adresse", "Code postal", "Ville", "Pays", "Message"];
  const example = ["Exemple: Sofia Martin", "En attente", 1, "sofia@example.com", "+212 600 000 000", "12 rue des Lilas", "20000", "Casablanca", "Maroc", ""];
  return toCsv([header, example]);
}

export function addressesToCsv(guests) {
  const withAddress = guests.filter((g) => g.address_line || g.city);
  const header = ["Nom", "Adresse", "Code postal", "Ville", "Pays", "Nombre de faire-part"];
  const rows = withAddress.map((g) => [
    g.full_name,
    g.address_line,
    g.postal_code,
    g.city,
    g.country || "France",
    1,
  ]);
  return toCsv([header, ...rows]);
}

export function downloadCsv(filename, csv) {
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}