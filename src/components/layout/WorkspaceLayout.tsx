import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Beef,
  Cloud,
  Cog,
  Droplets,
  FileText,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { useFarms } from "@/hooks/useFarm";
import { useNotifications } from "@/hooks/useNotifications";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

type WorkspaceLink = {
  to: string;
  label: string;
  icon: LucideIcon;
};

const navigationSections: { label: string; links: WorkspaceLink[] }[] = [
  {
    label: "Workspace",
    links: [{ to: "/dashboard", label: "Overview", icon: LayoutDashboard }],
  },
  {
    label: "Farm operations",
    links: [
      { to: "/irrigation", label: "Irrigation", icon: Droplets },
      { to: "/automation", label: "Automation", icon: Cog },
      { to: "/livestock", label: "Livestock", icon: Beef },
    ],
  },
  {
    label: "Field intelligence",
    links: [
      { to: "/weather", label: "Weather", icon: Cloud },
      { to: "/crop-health", label: "Crop health", icon: Leaf },
      { to: "/recommendations", label: "AI insights", icon: Sparkles },
      { to: "/reports", label: "Reports", icon: FileText },
      { to: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
];

export function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: farms } = useFarms();
  const { data: profile } = useProfile();
  const { unreadCount } = useNotifications();

  const currentPage = navigationSections
    .flatMap((section) => section.links)
    .find((link) => link.to === pathname);
  const farm = farms?.[0];
  const userName = profile?.full_name || user?.email?.split("@")[0] || "Farm manager";
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="workspace-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="workspace-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={cn("workspace-sidebar", sidebarOpen && "workspace-sidebar-open")}>
        <div className="workspace-brand">
          <Logo variant="light" />
          <button
            type="button"
            className="workspace-mobile-close"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-sidebar-caption">
          <span className="workspace-live-dot" />
          FARM OPERATIONS
        </div>

        <nav className="workspace-navigation" aria-label="Farm workspace">
          {navigationSections.map((section) => (
            <div className="workspace-nav-section" key={section.label}>
              <p className="workspace-nav-label">{section.label}</p>
              <div className="workspace-nav-links">
                {section.links.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn("workspace-nav-link", isActive && "workspace-nav-link-active")
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{label}</span>
                    {to === "/notifications" && unreadCount > 0 && (
                      <span className="workspace-nav-count">{unreadCount > 9 ? "9+" : unreadCount}</span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="workspace-sidebar-bottom">
          <div className="workspace-farm-summary">
            <div className="workspace-farm-icon">
              <Leaf size={17} />
            </div>
            <div className="workspace-farm-copy">
              <span>Current farm</span>
              <strong>{farm?.name || "Farm profile needed"}</strong>
              <small>{farm?.location || "Set up your farm overview"}</small>
            </div>
          </div>

          <button type="button" className="workspace-signout" onClick={handleSignOut}>
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-topbar-title">
            <button
              type="button"
              className="workspace-mobile-menu"
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="workspace-breadcrumb">AGRI IoT <span>/</span> {currentPage?.label || "Workspace"}</p>
              <h1>{currentPage?.label || "Farm workspace"}</h1>
            </div>
          </div>

          <div className="workspace-topbar-actions">
            <div className="workspace-farm-switcher" title={farm?.location || undefined}>
              <span className="workspace-farm-switcher-icon"><Activity size={16} /></span>
              <span>{farm?.name || "No farm selected"}</span>
            </div>
            <ThemeToggle />
            <Link
              to="/notifications"
              className="workspace-notification-button"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="workspace-notification-dot" />}
            </Link>
            <div className="workspace-user">
              <span className="workspace-user-avatar">{initials || "FM"}</span>
              <span className="workspace-user-name">{userName}</span>
            </div>
          </div>
        </header>

        <div className="workspace-page-area">
          <div className="workspace-botanical" aria-hidden="true" />
          {children}
        </div>
      </div>
    </div>
  );
}
