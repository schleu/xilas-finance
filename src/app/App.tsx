import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppErrorBoundary } from "@/components/ui/error-boundary";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/features/auth/components/AuthProvider";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AppLayout } from "./AppLayout";
import { ThemeProvider } from "./ThemeProvider";

const LoginPage = lazy(() =>
  import("@/features/auth/components/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import("@/features/dashboard/components/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const BillsPage = lazy(() =>
  import("@/features/bills/components/BillsPage").then((m) => ({ default: m.BillsPage })),
);
const NfceImportPage = lazy(() =>
  import("@/features/bills/components/NfceImportPage").then((m) => ({
    default: m.NfceImportPage,
  })),
);
const IncomesPage = lazy(() =>
  import("@/features/incomes/components/IncomesPage").then((m) => ({ default: m.IncomesPage })),
);
const SettingsPage = lazy(() =>
  import("@/features/settings/components/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center p-4">
      <p role="status" className="text-sm text-muted-foreground">
        Carregando página...
      </p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={150}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/despesas" element={<BillsPage />} />
                <Route path="/despesas/nfce" element={<NfceImportPage />} />
                <Route path="/contas" element={<Navigate to="/despesas" replace />} />
                <Route path="/rendas" element={<IncomesPage />} />
                <Route path="/configuracoes" element={<SettingsPage />} />
                <Route
                  path="/categorias"
                  element={<Navigate to="/configuracoes?aba=categorias" replace />}
                />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
