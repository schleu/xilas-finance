import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "@/app/App";
import * as authApi from "@/features/auth/api/authApi";
import { AuthProvider } from "@/features/auth/components/AuthProvider";

vi.mock("@/features/auth/api/authApi", () => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  signOut: vi.fn(),
}));

const mockedAuthApi = vi.mocked(authApi);

function makeSession(email = "usuario@example.com"): Session {
  return {
    access_token: "token-123",
    refresh_token: "refresh-123",
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: "11111111-1111-1111-1111-111111111111",
      email,
      app_metadata: {},
      user_metadata: {},
      aud: "authenticated",
      created_at: "2026-11-26T00:00:00Z",
    },
  };
}

let authListener: ((event: AuthChangeEvent, session: Session | null) => void) | null = null;

function renderApp(initialEntries: string[] = ["/"]) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("Auth flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authListener = null;
    window.history.replaceState(null, "", "/");

    mockedAuthApi.getSession.mockResolvedValue(null);
    mockedAuthApi.onAuthStateChange.mockImplementation((callback) => {
      authListener = callback;
      return () => {
        authListener = null;
      };
    });
    mockedAuthApi.signInWithPassword.mockResolvedValue(undefined);
    mockedAuthApi.resetPasswordForEmail.mockResolvedValue(undefined);
    mockedAuthApi.signOut.mockImplementation(async () => {
      authListener?.("SIGNED_OUT", null);
    });
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it.each(["/", "/contas", "/categorias", "/despesas"])(
    "redireciona usuário sem sessão da rota %s para /login sem cadastro público nem convite",
    async (route) => {
      renderApp([route]);

      expect(
        await screen.findByRole("heading", { name: /entrar no xilas finance/i }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /^convite$/i })).not.toBeInTheDocument();
      expect(
        screen.queryByRole("link", { name: /cadastr|criar conta|registrar/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /cadastr|criar conta|registrar/i }),
      ).not.toBeInTheDocument();
    },
  );

  it("valida campos do login em pt-BR e exibe alerta quando autenticação falha", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await screen.findByRole("heading", { name: /entrar no xilas finance/i });

    await user.click(screen.getByRole("button", { name: /^entrar$/i }));
    expect(await screen.findByText(/informe um e-mail válido/i)).toBeInTheDocument();
    expect(screen.getByText(/informe sua senha/i)).toBeInTheDocument();
    expect(mockedAuthApi.signInWithPassword).not.toHaveBeenCalled();

    mockedAuthApi.signInWithPassword.mockRejectedValueOnce(new Error("E-mail ou senha inválidos."));

    await user.type(screen.getByLabelText(/e-mail/i), "alice@example.com");
    await user.type(screen.getByLabelText(/^senha$/i), "senha-errada");
    await user.click(screen.getByRole("button", { name: /^entrar$/i }));

    expect(mockedAuthApi.signInWithPassword).toHaveBeenCalledWith("alice@example.com", "senha-errada");
    expect(await screen.findByRole("alert")).toHaveTextContent(/e-mail ou senha inválidos/i);
  });

  it("permite acesso às rotas protegidas autenticado e redireciona /login para /", async () => {
    mockedAuthApi.getSession.mockResolvedValue(makeSession("alice@example.com"));

    renderApp(["/login"]);

    expect(await screen.findByRole("heading", { name: /^início$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^início$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^despesas$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^rendas$/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^chat$/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^configurações$/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /usuário: alice@example\.com/i })).toHaveTextContent(
      "AL",
    );
    expect(screen.getByRole("button", { name: /^sair$/i })).toBeInTheDocument();
  });

  it("faz logout ao clicar em Sair e redireciona para /login", async () => {
    const user = userEvent.setup();
    mockedAuthApi.getSession.mockResolvedValue(makeSession("alice@example.com"));

    renderApp(["/"]);

    const logoutButton = await screen.findByRole("button", { name: /^sair$/i });
    await user.click(logoutButton);

    await waitFor(() => {
      expect(mockedAuthApi.signOut).toHaveBeenCalledTimes(1);
    });
    expect(
      await screen.findByRole("heading", { name: /entrar no xilas finance/i }),
    ).toBeInTheDocument();
  });

  it("permite solicitar redefinição de senha com mensagem não-enumerante", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await screen.findByRole("heading", { name: /entrar no xilas finance/i });
    await user.click(screen.getByRole("button", { name: /esqueci minha senha/i }));

    expect(await screen.findByRole("heading", { name: /redefinir senha/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/e-mail/i), "usuario@example.com");
    await user.click(screen.getByRole("button", { name: /enviar link/i }));

    await waitFor(() => {
      expect(mockedAuthApi.resetPasswordForEmail).toHaveBeenCalledWith(
        "usuario@example.com",
        `${window.location.origin}/login`,
      );
    });
    expect(
      await screen.findByText(/se este e-mail estiver cadastrado, você receberá um link/i),
    ).toBeInTheDocument();
  });

  it("permite visualizar e ocultar a senha no login", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await screen.findByRole("heading", { name: /entrar no xilas finance/i });

    const passwordInput = screen.getByLabelText(/^senha$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    await user.click(screen.getByRole("button", { name: /mostrar senha/i }));
    expect(passwordInput.type).toBe("text");

    await user.click(screen.getByRole("button", { name: /ocultar senha/i }));
    expect(passwordInput.type).toBe("password");
  });
});
