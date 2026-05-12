import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  GraduationCap,
  ClipboardList,
  Menu,
  Building2,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const allNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin"] },
  { to: "/job-seekers", label: "Job Seekers", icon: Users, roles: ["admin"] },
  { to: "/employers", label: "Employers", icon: Building2, roles: ["admin"] },
  { to: "/jobs", label: "Job Postings", icon: Briefcase, roles: ["admin", "job_seeker"] },
  { to: "/applications", label: "Applications", icon: FileText, roles: ["admin", "job_seeker"] },
  { to: "/training", label: "Training Programs", icon: GraduationCap, roles: ["admin", "job_seeker"] },
  { to: "/enrollments", label: "Enrollments", icon: ClipboardList, roles: ["admin", "job_seeker"] },
];

const SIDEBAR_COLLAPSED_KEY = "jerms-sidebar-collapsed";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { role, user, signOut } = useAuth();

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  const navItems = allNavItems.filter((item) => role && item.roles.includes(role));

  return (
    <div className="min-h-screen flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 bg-sidebar text-sidebar-foreground flex flex-col",
          "transition-[width,transform] duration-200 ease-in-out",
          "w-64 lg:translate-x-0",
          collapsed && "lg:w-[4.5rem]",
          !collapsed && "lg:w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 px-5 py-5 border-b border-sidebar-border shrink-0",
            collapsed && "lg:flex-col lg:gap-2 lg:px-2 lg:py-4 lg:justify-center",
            !collapsed && "justify-between",
          )}
        >
          <div className={cn("flex items-center gap-3 min-w-0", !collapsed && "flex-1", collapsed && "lg:flex-initial")}>
            <div className="w-9 h-9 rounded-lg hero-gradient flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className={cn("min-w-0", collapsed && "lg:hidden")}>
              <h1 className="font-bold text-base text-sidebar-accent-foreground tracking-tight">JERMS</h1>
              <p className="text-[10px] text-sidebar-foreground/60 leading-tight">Jobs & Economic Resilience</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              "hidden lg:flex items-center justify-center rounded-md p-1.5",
              "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
              "shrink-0",
              collapsed && "lg:mt-1",
            )}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  collapsed && "lg:justify-center lg:px-2",
                )}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span className={cn("truncate", collapsed && "lg:hidden")}>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div
          className={cn(
            "px-4 py-4 border-t border-sidebar-border space-y-3 shrink-0",
            collapsed && "lg:px-2 lg:space-y-2",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-3",
              collapsed && "lg:flex-col lg:gap-2",
            )}
          >
            <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-semibold text-sidebar-primary shrink-0">
              {user?.user_metadata?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2) ?? "??"}
            </div>
            <div className={cn("flex-1 min-w-0", collapsed && "lg:hidden")}>
              <p className="text-xs font-medium text-sidebar-accent-foreground truncate">
                {user?.user_metadata?.full_name ?? user?.email}
              </p>
              <p className="text-[10px] text-sidebar-foreground/50 capitalize">
                {role?.replace("_", " ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            title={collapsed ? "Sign out" : undefined}
            onClick={signOut}
            className={cn(
              "flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors w-full px-1",
              collapsed && "lg:justify-center",
            )}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className={cn(collapsed && "lg:hidden")}>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b px-4 lg:px-6 py-3 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-md hover:bg-muted"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground hidden sm:block">
            Jobs & Economic Resilience Management System
          </span>
        </header>
        <div className="p-4 lg:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
