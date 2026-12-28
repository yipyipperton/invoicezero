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
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4">
          <NavLink to="/" className="shrink-0">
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
              onClick={() => {
                void createInvoice().then((invoice) => navigate(`/app/invoices/${invoice.id}`));
              }}
            >
              <Plus className="h-4 w-4" />
              New invoice
            </Button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-muted-foreground",
                  isActive && "bg-muted text-foreground",
                )
              }
            >
              <link.icon className="h-3.5 w-3.5" />
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
