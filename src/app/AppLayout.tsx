import {
  Bell,
  Globe,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Receipt,
  Settings,
  Sun,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { getGradientTheme } from "@/app/gradientThemes";
import { useTheme } from "@/app/themeContext";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getUserInitials, useUserProfile } from "@/features/auth/hooks/useUserProfile";
import { DueAlertsModal } from "@/features/bills/components/DueAlertsModal";
import { useDueAlerts } from "@/features/bills/hooks/useDueAlerts";

const DUE_ALERTS_SESSION_KEY = "xilas:due-alerts-shown";

const SOCIAL_LINKS: ReadonlyArray<{ href: string; label: string; icon: ReactNode }> = [
  {
    href: "https://www.linkedin.com/in/daniloschleu/",
    label: "LinkedIn",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    href: "https://portfolio-danilo-schleu.netlify.app/",
    label: "Portfólio",
    icon: <Globe className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "https://github.com/schleu",
    label: "GitHub",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
      </svg>
    ),
  },
];

const navLinks: ReadonlyArray<{ path: string; label: string; icon: LucideIcon }> = [
  { path: "/", label: "Início", icon: Home },
  { path: "/despesas", label: "Despesas", icon: Receipt },
  { path: "/rendas", label: "Rendas", icon: Wallet },
  { path: "/chat", label: "Chat", icon: MessageSquare },
  { path: "/configuracoes", label: "Configurações", icon: Settings },
];

export function AppLayout() {
  const { session, signOut } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const gradientDef = getGradientTheme(resolvedTheme);
  const isDark = gradientDef ? gradientDef.colorScheme === "dark" : resolvedTheme === "dark";
  const location = useLocation();
  const currentRouteKey = `${location.pathname}${location.search}`;
  const [openMenuRouteKey, setOpenMenuRouteKey] = useState<string | null>(null);
  const mobileMenuOpen = openMenuRouteKey === currentRouteKey;
  const [alertsModalOverride, setAlertsModalOverride] = useState<boolean | null>(null);

  const user = session?.user;
  const { data: dueAlerts = [] } = useDueAlerts(Boolean(user?.id));
  const { data: profileDisplayName } = useUserProfile(user?.id);

  const alreadyShownInSession = (() => {
    try {
      return window.sessionStorage.getItem(DUE_ALERTS_SESSION_KEY) === "1";
    } catch {
      return true;
    }
  })();

  const alertsModalOpen =
    alertsModalOverride !== null
      ? alertsModalOverride
      : Boolean(user?.id) && dueAlerts.length > 0 && !alreadyShownInSession;

  const handleAlertsOpenChange = (open: boolean) => {
    if (!open) {
      try {
        window.sessionStorage.setItem(DUE_ALERTS_SESSION_KEY, "1");
      } catch {
        // ignore storage restrictions
      }
    }
    setAlertsModalOverride(open);
  };
  const metadata = user?.user_metadata as Record<string, unknown> | undefined;
  const metaName =
    (typeof metadata?.display_name === "string" && metadata.display_name) ||
    (typeof metadata?.full_name === "string" && metadata.full_name) ||
    null;

  const displayName = profileDisplayName || metaName || null;
  const email = user?.email ?? null;
  const initials = getUserInitials(displayName, email);
  const userLabel = displayName || email || "Usuário";

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuRouteKey(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4 sm:px-6">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Pular para o conteúdo principal
      </a>

      <header className="mb-6 border-b pb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BrandLogo size={26} decorative />
              <span>Xilas Finance</span>
            </Link>

            <nav
              aria-label="Navegação principal"
              className="hidden items-center gap-1 text-sm text-muted-foreground md:flex"
            >
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === "/"}
                    className={({ isActive }) =>
                      [
                        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "bg-muted font-medium text-foreground"
                          : "hover:bg-muted/60 hover:text-foreground",
                      ].join(" ")
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <IconTooltipButton
                label={
                  dueAlerts.length > 0
                    ? `Alertas de contas (${dueAlerts.length})`
                    : "Alertas de contas"
                }
                variant="outline"
                icon={<Bell className="h-4 w-4" aria-hidden="true" />}
                onClick={() => handleAlertsOpenChange(true)}
              />
              {dueAlerts.length > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground"
                >
                  {dueAlerts.length}
                </span>
              )}
            </div>

            <IconTooltipButton
              label={isDark ? "Alternar para tema claro" : "Alternar para tema escuro"}
              variant="outline"
              icon={
                isDark ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )
              }
              onClick={() => setTheme(isDark ? "light" : "dark")}
            />

            <div
              role="img"
              aria-label={`Usuário: ${userLabel}`}
              title={userLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground select-none"
            >
              {initials}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => void signOut()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sair
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="md:hidden"
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() =>
                setOpenMenuRouteKey((prev) => (prev === currentRouteKey ? null : currentRouteKey))
              }
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Menu mobile"
            className="mt-3 space-y-1 rounded-lg border bg-card p-2 shadow-sm md:hidden"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={() => setOpenMenuRouteKey(null)}
                  className={({ isActive }) =>
                    [
                      "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    ].join(" ")
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
            <div className="border-t pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  setOpenMenuRouteKey(null);
                  void signOut();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </Button>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      <DueAlertsModal
        open={alertsModalOpen}
        onOpenChange={handleAlertsOpenChange}
        alerts={dueAlerts}
      />

      <footer className="mt-10 border-t pt-4 pb-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Xilas Finance</span>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
