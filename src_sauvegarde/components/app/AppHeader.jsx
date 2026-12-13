import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link to="/dashboard" className="flex items-baseline gap-2">
          <span className="font-heading text-[24px] leading-none">Noces</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden max-w-[180px] truncate text-[12.5px] text-muted-foreground sm:block">
            {user?.name || user?.full_name || user?.email}
          </span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
            Déconnexion
          </button>
        </div>
      </div>
    </header>
  );
}