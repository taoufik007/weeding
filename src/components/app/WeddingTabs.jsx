import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";

const BASE_TABS = [
  { to: "/weddings/$weddingId", label: "Aperçu", exact: true },
  { to: "/weddings/$weddingId/design", label: "Faire-part", exact: false },
  { to: "/weddings/$weddingId/share", label: "Partage & envoi", exact: false },
];

export default function WeddingTabs({ weddingId }) {
  const { user, isLoadingAuth } = useAuth();
  const canManageGuests = isLoadingAuth || user?.role === "admin" || hasPackageFeature(user?.packageKey, "standard");
  const isPremium = isLoadingAuth || user?.role === "admin" || hasPackageFeature(user?.packageKey, "premium");
  let tabs = canManageGuests
    ? [BASE_TABS[0], { to: "/weddings/$weddingId/guests", label: "Invités", exact: false }, ...BASE_TABS.slice(1)]
    : BASE_TABS;
  if (isPremium) {
    tabs = [
      ...tabs,
      { to: "/weddings/$weddingId/budget", label: "Budget", exact: false },
      { to: "/weddings/$weddingId/seating", label: "Plan de table", exact: false },
    ];
  }

  return (
    <nav className="flex gap-6 overflow-x-auto border-b border-border">
      {tabs.map((tab) => (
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