import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppErrorBoundary } from "./error-boundary";

function Boom({ message }: { message: string }): never {
  throw new Error(message);
}

describe("AppErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe fallback amigável para erro de configuração do Supabase", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <Boom message="Defina VITE_FINANCE_SUPABASE_URL e VITE_FINANCE_SUPABASE_ANON_KEY" />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/variáveis de ambiente do supabase/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /recarregar página/i })).toBeInTheDocument();
  });

  it("exibe mensagem genérica amigável sem expor detalhes técnicos", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <Boom message="TypeError: cannot read properties of undefined (reading 'foo')" />
      </AppErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(/erro inesperado/i);
    expect(screen.getByRole("alert")).not.toHaveTextContent(/cannot read properties/i);
  });
});
