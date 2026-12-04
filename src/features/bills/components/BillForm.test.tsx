import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Bill } from "@/features/bills/api/billsApi";
import { todayIsoFortaleza } from "@/features/bills/schemas/billSchema";
import type { Category } from "@/features/categories/api/categoriesApi";
import type { Store } from "@/features/stores/api/storesApi";
import { BillForm } from "./BillForm";

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ session: { access_token: "test-token" }, user: { id: "u1" } }),
}));

const categories: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "u1",
    name: "Fixa",
    is_default: true,
    created_at: "2026-11-26T00:00:00Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "u1",
    name: "Variável",
    is_default: true,
    created_at: "2026-11-26T00:00:00Z",
  },
];

const stores: Store[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    user_id: "u1",
    name: "Assaí",
    store_type: "physical",
    store_subtype: "supermarket",
    is_default: false,
    created_at: "2026-11-26T00:00:00Z",
  },
];

describe("BillForm (T-10, 009 & 012)", () => {
  it("assume data atual como default de vencimento, remove campo Loja cadastrada e oferece autocomplete", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<BillForm categories={categories} stores={stores} onSubmit={onSubmit} />);

    expect(screen.getByLabelText(/vencimento/i)).toHaveValue(todayIsoFortaleza());
    expect(screen.queryByLabelText(/loja cadastrada/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/empresa \/ loja/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /mais opções/i }));
    const companyInput = screen.getByLabelText(/empresa \/ loja/i);
    await user.click(companyInput);
    const option = await screen.findByRole("option", { name: "Assaí" });
    await user.click(option);
    expect(companyInput).toHaveValue("Assaí");

    await user.type(screen.getByLabelText(/descrição/i), "Compras");
    const amountInput = screen.getByLabelText(/valor/i);
    await user.type(amountInput, "120.50");
    await user.tab();
    expect(amountInput).toHaveValue("120,50");

    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          description: "Compras",
          company: "Assaí",
          store_id: stores[0]!.id,
          amount_cents: 12050,
          due_date: todayIsoFortaleza(),
          reference_month: `${todayIsoFortaleza().slice(0, 7)}-01`,
        }),
        expect.objectContaining({
          targetInvoice: { mode: "auto_create", paymentType: "food_voucher" },
        }),
      );
    });
  });

  it("não salva sem campos obrigatórios e exibe erros por campo", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<BillForm categories={categories} onSubmit={onSubmit} />);

    await user.clear(screen.getByLabelText(/vencimento/i));
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    expect(await screen.findByText(/informe a descrição/i)).toBeInTheDocument();
    expect(screen.getByText(/informe um valor válido/i)).toBeInTheDocument();
    expect(screen.getByText(/informe uma data válida/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("exibe e exige banco, agência e conta apenas quando tipo = débito em conta", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<BillForm categories={categories} onSubmit={onSubmit} />);

    expect(screen.queryByLabelText(/^banco/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^agência/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^conta/i)).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/tipo de pagamento/i), "debit");

    expect(screen.getByLabelText(/^banco/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^agência/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^conta/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/descrição/i), "Energia");
    await user.type(screen.getByLabelText(/valor/i), "250,00");
    await user.clear(screen.getByLabelText(/vencimento/i));
    await user.type(screen.getByLabelText(/vencimento/i), "2026-12-15");
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    expect(await screen.findByText(/informe o banco/i)).toBeInTheDocument();
    expect(screen.getByText(/informe a agência/i)).toBeInTheDocument();
    expect(screen.getByText(/informe a conta/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/^banco/i), "Banco X");
    await user.selectOptions(screen.getByLabelText(/tipo de pagamento/i), "pix");
    expect(screen.queryByLabelText(/^banco/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          description: "Energia",
          amount_cents: 25000,
          payment_type: "pix",
          bank: null,
          agency: null,
          account_number: null,
        }),
      );
    });
  });

  it("converte valor em BRL para centavos inteiros e envia conta paga com mês de referência explícito", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<BillForm categories={categories} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /mais opções/i }));
    await user.type(screen.getByLabelText(/descrição/i), "Aluguel");
    await user.type(screen.getByLabelText(/empresa \/ loja/i), "Imobiliária");
    await user.selectOptions(screen.getByLabelText(/categoria/i), categories[0]!.id);
    await user.type(screen.getByLabelText(/valor/i), "1.250,50");
    await user.clear(screen.getByLabelText(/vencimento/i));
    await user.type(screen.getByLabelText(/vencimento/i), "2027-01-10");
    await user.clear(screen.getByLabelText(/mês\/ano de referência/i));
    await user.type(screen.getByLabelText(/mês\/ano de referência/i), "2026-12");
    await user.selectOptions(screen.getByLabelText(/status/i), "paid");

    const paidAtInput = screen.getByLabelText(/data de pagamento/i) as HTMLInputElement;
    expect(paidAtInput.value).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        description: "Aluguel",
        company: "Imobiliária",
        category_id: categories[0]!.id,
        amount_cents: 125050,
        payment_type: "pix",
        bank: null,
        agency: null,
        account_number: null,
        due_date: "2027-01-10",
        reference_month: "2026-12-01",
        status: "paid",
        paid_at: paidAtInput.value,
      });
    });
  });

  it("preenche dados bancários completos na edição de conta em débito", () => {
    const existingBill: Bill = {
      id: "bill-1",
      user_id: "u1",
      description: "Energia",
      company: "Enel",
      category_id: categories[0]!.id,
      amount_cents: 19990,
      payment_type: "debit",
      bank: "Banco do Brasil",
      agency: "1234",
      account_number: "56789-0",
      due_date: "2026-12-15",
      reference_month: "2026-12-01",
      status: "pending",
      paid_at: null,
      created_at: "2026-11-26T00:00:00Z",
      updated_at: "2026-11-26T00:00:00Z",
    };

    render(<BillForm categories={categories} initialBill={existingBill} onSubmit={vi.fn()} />);

    expect(screen.getByLabelText(/descrição/i)).toHaveValue("Energia");
    expect(screen.getByLabelText(/valor/i)).toHaveValue("199,90");
    expect(screen.getByLabelText(/^banco/i)).toHaveValue("Banco do Brasil");
    expect(screen.getByLabelText(/^agência/i)).toHaveValue("1234");
    expect(screen.getByLabelText(/^conta/i)).toHaveValue("56789-0");
  });

  it("permite marcar nova conta como recorrente (T-17 / US-2b)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<BillForm categories={categories} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/descrição/i), "Aluguel");
    await user.type(screen.getByLabelText(/valor/i), "1500,00");
    await user.clear(screen.getByLabelText(/vencimento/i));
    await user.type(screen.getByLabelText(/vencimento/i), "2026-12-05");
    await user.click(screen.getByRole("button", { name: /mais opções/i }));
    await user.click(screen.getByLabelText(/^recorrente/i));
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ description: "Aluguel", amount_cents: 150000 }),
        { recurring: true },
      );
    });
  });

  it("permite escolher escopo 'só este' ou 'este e os futuros pendentes' ao editar conta recorrente (T-17)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const recurringBill: Bill = {
      id: "bill-rec-1",
      user_id: "u1",
      description: "Academia",
      company: null,
      category_id: categories[0]!.id,
      amount_cents: 12000,
      payment_type: "credit",
      bank: null,
      agency: null,
      account_number: null,
      due_date: "2026-12-10",
      status: "pending",
      paid_at: null,
      recurring_rule_id: "rule-1",
      created_at: "2026-11-26T00:00:00Z",
      updated_at: "2026-11-26T00:00:00Z",
    };

    render(<BillForm categories={categories} initialBill={recurringBill} onSubmit={onSubmit} />);

    expect(screen.getByLabelText(/só este lançamento/i)).toBeChecked();
    await user.click(screen.getByLabelText(/este e os futuros pendentes/i));
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ description: "Academia" }),
        { editScope: "future" },
      );
    });
  });

  it("preenche mês de referência com o mês atual, oferece pré-definidos e bloqueia duplicidade (Spec 014 / US-3)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const currentMonth = todayIsoFortaleza().slice(0, 7);

    render(
      <BillForm
        categories={categories}
        stores={stores}
        existingBills={[
          {
            id: "existing-1",
            description: "Água",
            amount_cents: 12000,
            due_date: todayIsoFortaleza(),
            reference_month: `${currentMonth}-01`,
          },
        ]}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole("button", { name: /mais opções/i }));
    expect(screen.getByLabelText(/mês\/ano de referência/i)).toHaveValue(currentMonth);

    await user.click(screen.getByRole("button", { name: /água · cagece/i }));
    expect(screen.getByLabelText(/descrição/i)).toHaveValue("Água");
    expect(screen.getByLabelText(/empresa \/ loja/i)).toHaveValue("Cagece");
    expect(screen.getByLabelText(/categoria/i)).toHaveValue(categories[0]!.id);
    expect(screen.getByLabelText(/tipo de pagamento/i)).toHaveValue("pix");

    await user.type(screen.getByLabelText(/valor/i), "120,00");
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));

    expect(await screen.findByText(/já existe uma despesa cadastrada/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /fatura cartão de crédito · nubank/i }));
    expect(screen.getByLabelText(/descrição/i)).toHaveValue("Fatura Cartão de Crédito");
    expect(screen.getByLabelText(/empresa \/ loja/i)).toHaveValue("Nubank");
    expect(screen.getByLabelText(/tipo de pagamento/i)).toHaveValue("credit");
    expect(screen.getByLabelText(/valor/i)).toHaveValue("");
  });

  it("suporta subitens em 2 níveis na fatura de cartão e bloqueia *supermercado sem fatura vinculada (Spec 019)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<BillForm categories={categories} stores={stores} onSubmit={onSubmit} />);

    // *supermercado sem fatura vinculada deve ser bloqueado
    await user.type(screen.getByLabelText(/descrição/i), "Padaria do Bairro");
    await user.type(screen.getByLabelText(/valor/i), "35,00");
    const invoiceSelect = screen.getByLabelText(/fatura de cartão vinculada/i);
    await user.selectOptions(invoiceSelect, "");
    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));
    expect(
      await screen.findByText(/devem estar vinculadas a uma fatura de cartão/i),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    // Fatura Alimentação (Alelo) com subitens em 2 níveis
    await user.selectOptions(screen.getByLabelText(/tipo de pagamento/i), "food_voucher");
    await user.click(screen.getByRole("button", { name: /adicionar compra/i }));
    await user.type(screen.getByLabelText(/estabelecimento \/ compra/i), "Assaí 15/11");
    await user.click(screen.getByRole("button", { name: /adicionar produto/i }));
    await user.type(screen.getByLabelText(/descrição do produto/i), "Arroz");
    await user.type(screen.getByLabelText(/valor unitário/i), "5,00");
    await user.click(screen.getByRole("button", { name: /usar soma como valor da fatura/i }));
    expect(screen.getByLabelText(/valor \(r\$\)/i)).toHaveValue("5,00");

    await user.click(screen.getByRole("button", { name: /salvar despesa/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          payment_type: "food_voucher",
          amount_cents: 500,
        }),
        expect.objectContaining({
          purchaseEntries: [
            expect.objectContaining({
              item_type: "supermarket",
              description: "Assaí 15/11",
              total_cents: 500,
              products: [expect.objectContaining({ description: "Arroz", total_cents: 500 })],
            }),
          ],
        }),
      );
    });
  });
});
