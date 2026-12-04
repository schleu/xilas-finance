import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandLogo } from "./brand-logo";
import { CardSkeleton, Skeleton, TableSkeleton } from "./skeleton";

describe("BrandLogo & Skeleton (Spec 022)", () => {
  it("renderiza a logomarca com texto alternativo acessível", () => {
    render(<BrandLogo />);
    expect(screen.getByRole("img", { name: /logomarca xilas finance/i })).toBeInTheDocument();
  });

  it("renderiza skeletons de tabela e card com role=status acessível", () => {
    render(
      <div>
        <Skeleton className="h-4 w-10" />
        <TableSkeleton rows={3} columns={4} label="Carregando tabela..." />
        <CardSkeleton label="Carregando card..." />
      </div>,
    );

    const statuses = screen.getAllByRole("status");
    expect(statuses).toHaveLength(2);
    expect(screen.getByText("Carregando tabela...")).toBeInTheDocument();
    expect(screen.getByText("Carregando card...")).toBeInTheDocument();
  });
});
