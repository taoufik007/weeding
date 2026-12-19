export const REGISTRATION_PACKAGES = [
  { key: "basic", name: "Basic", priceMad: 390, gumroadPriceEur: 39, durationMonths: 1 },
  { key: "standard", name: "Standard", priceMad: 690, gumroadPriceEur: 69, durationMonths: 2 },
  { key: "premium", name: "Premium", priceMad: 1200, gumroadPriceEur: 120, durationMonths: 4 },
];

const PACKAGE_LEVEL = { basic: 1, standard: 2, premium: 3 };

export function hasPackageFeature(packageKey, requiredPackage) {
  if (!packageKey) return true;
  return (PACKAGE_LEVEL[packageKey] || 0) >= (PACKAGE_LEVEL[requiredPackage] || Infinity);
}

export const REGISTRATION_MODELS = [
  { id: "invitation-rideau-perles", name: "Rideau de perles", src: "/modeles/invitation-rideau-perles/index.html", templateId: "edition-luxe" },
  { id: "classique", name: "Classique", src: "/modeles/classique/index.html", templateId: "ivoire" },
  { id: "invitation-rideau-velours", name: "Rideau de velours", src: "/modeles/invitation-rideau-velours/index.html", templateId: "edition-minuit" },
  { id: "invitation-sceau-arche", name: "Sceau d'arche", src: "/modeles/invitation-sceau-arche/index.html", templateId: "edition-luxe" },
  { id: "sarah-yanis", name: "Édition minuit", src: "/modeles/sarah-yanis/index.html", templateId: "edition-minuit" },
  { id: "elisa-jhon", name: "Édition luxe", src: "/modeles/elisa-jhon/index.html", templateId: "edition-luxe" },
  { id: "sauge-camille-adrien", name: "Sauge", src: "/modeles/sauge-camille-adrien/index.html", templateId: "edition-jardin" },
];