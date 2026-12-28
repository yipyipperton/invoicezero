import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Building2,
  FileText,
  LayoutDashboard,
  Moon,
  Plus,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import { Wordmark } from "../Logo";
import { Button } from "../ui/button";
import { useTheme } from "../../hooks/useTheme";
import { useWorkspace } from "../../store/workspace";
import { cn } from "../../lib/cn";

const links = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/invoices", label: "Invoices", icon: FileText },
  { to: "/app/clients", label: "Clients", icon: Users },
  { to: "/app/business", label: "Business", icon: Building2 },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const { resolved, toggle } = useTheme();
  const createInvoice = useWorkspace((state) => state.createInvoice);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4">
          <NavLink to="/" className="min-w-0 shrink">
            <Wordmark />
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                    isActive && "bg-muted text-foreground",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
              {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              className="hidden sm:inline-flex"
              onClick={() => {
                void createInvoice().then((invoice) => navigate(`/app/invoices/${invoice.id}`));
              }}
            >
              <Plus className="h-4 w-4" />
              New invoice
            </Button>
            <Button
              className="sm:hidden"
              size="icon"
              aria-label="New invoice"
              onClick={() => {
                void createInvoice().then((invoice) => navigate(`/app/invoices/${invoice.id}`));
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-5 pb-28 md:py-6 md:pb-6">
        <Outlet />
      </main>
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Primary"
      >
        <div className="grid grid-cols-5">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[11px] text-muted-foreground",
                  isActive && "text-foreground",
                )
              }
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
