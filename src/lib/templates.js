export const FONT_OPTIONS = [
  { id: "cormorant", label: "Cormorant", display: '"Cormorant Garamond", Georgia, serif' },
  { id: "fraunces", label: "Fraunces", display: '"Fraunces", Georgia, serif' },
  { id: "italiana", label: "Italiana", display: '"Italiana", Georgia, serif' },
  { id: "playfair", label: "Playfair", display: '"Playfair Display", Georgia, serif' },
];

export const LAYOUT_OPTIONS = [
  { id: "center", label: "Centré" },
  { id: "editorial", label: "Éditorial" },
  { id: "frame", label: "Encadré" },
];

export const fontDisplay = (id) =>
  (FONT_OPTIONS.find((f) => f.id === id) || FONT_OPTIONS[0]).display;

const theme = (bg, ink, accent, font, layout) => ({
  colors: { bg, ink, accent },
  font,
  layout,
});

const luxeTheme = (bg, ink, accent, font) => ({
  colors: { bg, ink, accent },
  font,
  layout: "center",
  variant: "luxe",
});

export const TEMPLATES = [
  {
    id: "edition-luxe",
    name: "Édition luxe",
    tagline: "Page complète : programme de la journée, lieu, dress code et RSVP.",
    theme: luxeTheme("#FBF7F1", "#221E1A", "#A2764A", "fraunces"),
  },
  {
    id: "edition-minuit",
    name: "Édition minuit",
    tagline: "Bleu de minuit et or discret, pour un mariage de soirée.",
    theme: luxeTheme("#171C25", "#F4EEE1", "#C9A66B", "italiana"),
  },
  {
    id: "edition-jardin",
    name: "Édition jardin",
    tagline: "Sauge profonde et typographie éditoriale, esprit domaine.",
    theme: luxeTheme("#EDEFE7", "#262E27", "#6E7A5E", "cormorant"),
  },
  {
    id: "edition-blanc",
    name: "Édition blanche",
    tagline: "Blanc absolu et graphite, une mise en page minimaliste.",
    theme: luxeTheme("#FFFFFF", "#232323", "#8A8378", "playfair"),
  },
  {
    id: "ivoire",
    name: "Ivoire",
    tagline: "Papier ivoire, typographie fine, élégance discrète.",
    theme: theme("#FAF6EF", "#221F1B", "#B14E29", "cormorant", "center"),
  },
  {
    id: "sauge",
    name: "Sauge",
    tagline: "Vert poudré et mise en page éditoriale.",
    theme: theme("#ECEEE6", "#28302A", "#6E7A5E", "fraunces", "editorial"),
  },
  {
    id: "nuit",
    name: "Nuit étoilée",
    tagline: "Bleu profond et filets dorés pour un mariage de soirée.",
    theme: theme("#1B2430", "#F3EEE2", "#C9A66B", "italiana", "center"),
  },
  {
    id: "lin",
    name: "Blanc de lin",
    tagline: "Monochrome et sobre, un cadre intemporel.",
    theme: theme("#F5F2EC", "#2A2A28", "#8A8378", "playfair", "frame"),
  },
  {
    id: "riviera",
    name: "Riviera",
    tagline: "Bleu méditerranéen, esprit bord de mer.",
    theme: theme("#EDF1F2", "#1F3A44", "#4E7C8A", "cormorant", "frame"),
  },
  {
    id: "terracotta",
    name: "Terracotta",
    tagline: "Tons chauds et typographie affirmée.",
    theme: theme("#F7EDE4", "#3A2A22", "#B25B36", "fraunces", "editorial"),
  },
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];

export const isLuxe = (weddingOrTheme) =>
  (weddingOrTheme?.theme || weddingOrTheme || {}).variant === "luxe";

export const defaultTheme = () => JSON.parse(JSON.stringify(TEMPLATES[0].theme));