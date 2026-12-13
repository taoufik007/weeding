import { Link } from "@tanstack/react-router";

const TABS = [
  { to: "/weddings/$weddingId", label: "Aperçu", exact: true },
  { to: "/weddings/$weddingId/guests", label: "Invités", exact: false },
  { to: "/weddings/$weddingId/design", label: "Faire-part", exact: false },
  { to: "/weddings/$weddingId/share", label: "Partage & envoi", exact: false },
];

export default function WeddingTabs({ weddingId }) {
  return (
    <nav className="flex gap-6 overflow-x-auto border-b border-border">
      {TABS.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          params={{ weddingId }}
          activeOptions={{ exact: tab.exact }}
          className="relative whitespace-nowrap pb-3 text-[12px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          {({ isActive }) => (
            <>
              <span className={isActive ? "text-foreground" : undefined}>{tab.label}</span>
              <span
                className={`absolute inset-x-0 -bottom-px h-px ${isActive ? "bg-accent" : "bg-transparent"}`}
              />
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}