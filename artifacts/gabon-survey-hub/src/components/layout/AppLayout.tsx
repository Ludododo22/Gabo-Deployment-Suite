import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LayoutDashboard, FileText, Users, RefreshCw, Settings,
  LogOut, ChevronLeft, ChevronRight, Menu, X, Clipboard,
  BarChart3, Shield, Globe, Layout
} from "lucide-react";
import { useGetSyncStats } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
  badge?: number;
}

function NavLink({ item, collapsed, active }: { item: NavItem; collapsed: boolean; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href}>
      <motion.div
        whileHover={{ x: collapsed ? 0 : 2 }}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 group relative",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        )}
        data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
      >
        {active && (
          <motion.div
            layoutId="activeNav"
            className="absolute left-0 top-0 bottom-0 w-0.5 bg-sidebar-primary rounded-full"
          />
        )}
        <Icon className="w-5 h-5 flex-shrink-0" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              className="text-sm truncate overflow-hidden whitespace-nowrap"
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>
        {!collapsed && item.badge && item.badge > 0 ? (
          <Badge className="ml-auto text-xs bg-sidebar-primary text-sidebar-primary-foreground px-1.5 py-0">
            {item.badge}
          </Badge>
        ) : null}
      </motion.div>
    </Link>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: syncStats } = useGetSyncStats();

  const superAdminNavItems: NavItem[] = [
    { label: "Administration", href: "/admin", icon: Shield },
    { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
    { label: "Enquetes", href: "/surveys", icon: FileText },
    { label: "Equipe", href: "/team", icon: Users },
    { label: "Synchronisation", href: "/sync", icon: RefreshCw, badge: syncStats?.pending },
    { label: "Parametres", href: "/settings", icon: Settings },
  ];

  const ownerNavItems: NavItem[] = [
    { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
    { label: "Enquetes", href: "/surveys", icon: FileText },
    { label: "Modeles", href: "/templates", icon: Layout },
    { label: "Equipe", href: "/team", icon: Users },
    { label: "Synchronisation", href: "/sync", icon: RefreshCw, badge: syncStats?.pending },
    { label: "Parametres", href: "/settings", icon: Settings },
  ];

  const enqueteurNavItems: NavItem[] = [
    { label: "Mes Missions", href: "/my-missions", icon: Clipboard },
    { label: "Synchronisation", href: "/my-sync", icon: RefreshCw, badge: syncStats?.pending },
  ];

  const navItems =
    user?.role === "SUPER_ADMIN"
      ? superAdminNavItems
      : user?.role === "ENQUETEUR"
      ? enqueteurNavItems
      : ownerNavItems;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className={cn("flex items-center h-16 px-4 border-b border-sidebar-border", collapsed && "justify-center")}>
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <Globe className="w-4 h-4 text-sidebar-primary-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate tracking-tight">GabonSurveyHub</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">
                {user?.role === "SUPER_ADMIN" ? "Plateforme Admin" : user?.organization?.name ?? "Plateforme"}
              </p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Globe className="w-4 h-4 text-sidebar-primary-foreground" />
          </div>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {!collapsed && user?.role === "SUPER_ADMIN" && (
          <p className="text-xs text-sidebar-foreground/40 uppercase tracking-wider px-3 mb-2 mt-1">Superadmin</p>
        )}
        {navItems.map((item, i) => {
          const isAdminSeparator = user?.role === "SUPER_ADMIN" && i === 1 && !collapsed;
          return (
            <div key={item.href}>
              {isAdminSeparator && (
                <div className="my-2 border-t border-sidebar-border mx-3" />
              )}
              <NavLink
                item={item}
                collapsed={collapsed}
                active={location === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && location.startsWith(item.href))}
              />
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-2">
        <div className={cn("flex items-center gap-3 px-3 py-2 rounded-lg bg-sidebar-accent/30", collapsed && "justify-center")}>
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs font-bold">
              {user?.fullName?.charAt(0)?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground truncate leading-tight">{user?.fullName}</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">
                {user?.role === "SUPER_ADMIN" ? "Super Admin" :
                 user?.role === "OWNER" ? "Proprietaire" :
                 user?.role === "ADMIN_AGENCE" ? "Admin Agence" :
                 user?.role === "CHEF_EQUIPE" ? "Chef d'equipe" : "Enqueteur"}
              </p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className={cn(
            "w-full text-sidebar-foreground/60 hover:text-destructive hover:bg-destructive/10 gap-2 transition-colors",
            collapsed && "justify-center px-2"
          )}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Deconnexion</span>}
        </Button>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-sidebar border border-sidebar-border rounded-full items-center justify-center cursor-pointer hover:bg-sidebar-accent transition-colors z-10"
        data-testid="button-collapse-sidebar"
      >
        {collapsed ? <ChevronRight className="w-3 h-3 text-sidebar-foreground" /> : <ChevronLeft className="w-3 h-3 text-sidebar-foreground" />}
      </button>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <div className={cn("hidden lg:flex relative flex-shrink-0 transition-all duration-300", collapsed ? "w-16" : "w-64")}>
        {sidebarContent}
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden"
            >
              {sidebarContent}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 text-sidebar-foreground/60"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="lg:hidden flex items-center h-14 px-4 border-b border-border bg-card">
          <button onClick={() => setMobileOpen(true)} className="mr-3" data-testid="button-mobile-menu">
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-6 h-6 bg-primary rounded flex items-center justify-center mr-2">
            <Globe className="w-3 h-3 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight">GabonSurveyHub</span>
        </div>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
