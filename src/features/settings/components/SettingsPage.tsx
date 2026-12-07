import {
  Bookmark,
  CalendarClock,
  KeyRound,
  Landmark,
  LayoutGrid,
  MessageSquareText,
  Palette,
  Store,
  Tag,
  Tags,
  type LucideIcon,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ThemeToggle } from "@/app/ThemeToggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { BanksSection } from "@/features/banks/components/BanksSection";
import { BillPresetsSection } from "@/features/bills/components/BillPresetsSection";
import { CategoriesPage } from "@/features/categories/components/CategoriesPage";
import { ChatQuickPromptsSection } from "@/features/chat/components/ChatQuickPromptsSection";
import { HomeCardsVisibilityControl } from "@/features/dashboard/components/HomeCardsVisibilityControl";
import { IncomeTypesManager } from "@/features/incomes/components/IncomeTypesSection";
import { InvitesSection } from "@/features/invites/components/InvitesSection";
import { isInviteAdminEmail } from "@/features/invites/schemas/inviteSchemas";
import { GradientThemePicker } from "@/features/settings/components/GradientThemePicker";
import { HomePeriodFiltersSection } from "@/features/settings/components/HomePeriodFiltersSection";
import { StoresSection } from "@/features/stores/components/StoresSection";

export type SettingsTab =
  | "aparencia"
  | "convites"
  | "home-filtros"
  | "home-cards"
  | "categorias"
  | "lojas"
  | "bancos"
  | "modelos"
  | "tipos-renda"
  | "chat-perguntas";

interface SettingsMenuItem {
  id: SettingsTab;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

interface SettingsMenuGroup {
  id: "sistema" | "home" | "despesas" | "renda" | "chat";
  label: string;
  items: ReadonlyArray<SettingsMenuItem>;
}

const SETTINGS_GROUPS: ReadonlyArray<SettingsMenuGroup> = [
  {
    id: "sistema",
    label: "Configurações Gerais",
    items: [
      { id: "aparencia", label: "Aparência", icon: Palette },
      { id: "bancos", label: "Bancos", icon: Landmark },
      { id: "convites", label: "Convites", icon: KeyRound, adminOnly: true },
    ],
  },
  {
    id: "home",
    label: "Home",
    items: [
      { id: "home-filtros", label: "Filtros de tempo", icon: CalendarClock },
      { id: "home-cards", label: "Cards da Home", icon: LayoutGrid },
    ],
  },
  {
    id: "despesas",
    label: "Despesas",
    items: [
      { id: "categorias", label: "Categorias", icon: Tag },
      { id: "lojas", label: "Lojas", icon: Store },
      { id: "modelos", label: "Modelos", icon: Bookmark },
    ],
  },
  {
    id: "renda",
    label: "Renda",
    items: [{ id: "tipos-renda", label: "Categorias", icon: Tags }],
  },
  {
    id: "chat",
    label: "Chat",
    items: [{ id: "chat-perguntas", label: "Perguntas rápidas", icon: MessageSquareText }],
  },
];

const VALID_TABS = new Set<SettingsTab>([
  "aparencia",
  "convites",
  "home-filtros",
  "home-cards",
  "categorias",
  "lojas",
  "bancos",
  "modelos",
  "tipos-renda",
  "chat-perguntas",
]);

function parseTab(value: string | null, isAdmin: boolean): SettingsTab {
  if (value && VALID_TABS.has(value as SettingsTab)) {
    if (value === "convites" && !isAdmin) return "aparencia";
    return value as SettingsTab;
  }
  return "aparencia";
}

export function SettingsPage() {
  const { session } = useAuth();
  const isAdmin = isInviteAdminEmail(session?.user?.email);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get("aba"), isAdmin);

  const selectTab = (tab: SettingsTab) => {
    setSearchParams({ aba: tab }, { replace: true });
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Personalize o sistema, a Home, despesas, rendas e o chat em um só lugar.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_1fr] md:items-start">
        <aside>
          <nav
            aria-label="Submenu de configurações"
            className="flex flex-col gap-3 rounded-lg border bg-card p-2.5"
          >
            {SETTINGS_GROUPS.map((group) => (
              <div key={group.id} className="space-y-1">
                <p className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </p>
                <div className="flex flex-row gap-1 overflow-x-auto md:flex-col">
                  {group.items
                    .filter((tab) => !tab.adminOnly || isAdmin)
                    .map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => selectTab(tab.id)}
                        className={[
                          "inline-flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        ].join(" ")}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          {activeTab === "aparencia" && (
            <Card>
              <CardHeader>
                <CardTitle>Aparência</CardTitle>
                <CardDescription>
                  Escolha entre o tema claro, escuro, deserto, gradientes ou seguir a preferência do seu sistema.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">Tema do aplicativo</p>
                    <p className="text-xs text-muted-foreground">
                      Sua preferência fica salva automaticamente neste navegador.
                    </p>
                  </div>
                  <ThemeToggle />
                </div>
                <div className="border-t pt-6">
                  <GradientThemePicker />
                </div>
              </CardContent>
            </Card>
          )}
          {activeTab === "convites" && isAdmin && <InvitesSection />}
          {activeTab === "home-filtros" && <HomePeriodFiltersSection />}
          {activeTab === "home-cards" && (
            <Card>
              <CardHeader>
                <CardTitle>Cards da Home</CardTitle>
                <CardDescription>
                  Oculte ou reexiba qualquer card exibido na tela inicial. Suas alterações sincronizam
                  com o botão &ldquo;Personalizar&rdquo; da Home.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HomeCardsVisibilityControl />
              </CardContent>
            </Card>
          )}
          {activeTab === "categorias" && <CategoriesPage />}
          {activeTab === "lojas" && <StoresSection />}
          {activeTab === "bancos" && <BanksSection />}
          {activeTab === "modelos" && <BillPresetsSection />}
          {activeTab === "tipos-renda" && <IncomeTypesManager />}
          {activeTab === "chat-perguntas" && <ChatQuickPromptsSection />}
        </div>
      </div>
    </section>
  );
}
