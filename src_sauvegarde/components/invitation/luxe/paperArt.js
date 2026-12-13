const petals = Array.from({ length: 11 }, (_, index) => {
  const angle = (index * 360) / 11;
  return `<ellipse cx="160" cy="100" rx="17" ry="60" fill="#ffffff" transform="rotate(${angle.toFixed(2)} 160 160)"/>`;
}).join("");

const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><g opacity="0.6">${petals}<circle cx="160" cy="160" r="21" fill="#ffffff"/></g></svg>`;

const leaf = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 100C49 72 8 64 3 22C19 7 36 14 50 25C64 14 81 7 97 22C92 64 51 72 50 100Z" fill="#ffffff" fill-opacity="0.9"/><path d="M50 100L12 28M50 100L50 22M50 100L88 28" stroke="#b89a5c" stroke-opacity="0.5" fill="none"/></svg>`;

const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export const artTile = uri(tile);
export const leafImage = uri(leaf);