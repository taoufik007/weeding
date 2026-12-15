import { Link } from "@tanstack/react-router";
import { Crown, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link to="/dashboard" lang="en" className="flex min-w-0 items-center gap-2">
          <img src="/img/the-unique-invite-logo.png" alt="" className="h-9 w-9 shrink-0 rounded-full border border-[#d6b370]/60 bg-[#fbf6e8] p-1" />
          <span className="whitespace-nowrap text-[20px] leading-none" style={{ fontFamily: '"Pinyon Script", cursive' }}>
            The Unique Invite
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {user?.role === "admin" && (
            <Link to="/admin/orders" className="text-[12px] text-muted-foreground transition-colors hover:text-foreground">
              Demandes
            </Link>
          )}
          {user?.packageName && (
            <span className="hidden items-center gap-1.5 rounded-full border border-[#d6b370]/35 bg-[#d6b370]/10 px-3 py-1.5 text-[10.5px] text-[#99573a] md:inline-flex">
              <Crown className="h-3 w-3" />
              {user.packageName}
            </span>
          )}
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