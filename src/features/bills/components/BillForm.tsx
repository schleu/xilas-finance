import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Bank } from "@/features/banks/api/banksApi";
import type { Bill, RecurringEditScope } from "@/features/bills/api/billsApi";
import {
  CardInvoiceEntriesSection,
  draftPurchaseEntriesToInputs,
  type DraftPurchaseEntry,
} from "@/features/bills/components/CardInvoiceEntriesSection";
import { StoreAutocomplete } from "@/features/bills/components/StoreAutocomplete";
import {
  SupermarketItemsSection,
  draftSubItemsToInputs,
  type DraftSubItem,
} from "@/features/bills/components/SupermarketItemsSection";
import {
  findDuplicateBill,
  normalizeBillText,
  type DuplicateBillCandidate,
} from "@/features/bills/lib/duplicateBill";
import { renderPresetIcon } from "@/features/bills/lib/presetIcons";
import {
  isSupermarketExpense,
  type BillItemInput,
  type BillPurchaseEntryInput,
  type SupermarketPaymentMethod,
} from "@/features/bills/schemas/billItemSchema";
import {
  DEFAULT_BILL_PRESETS,
  type BillPresetItem,
} from "@/features/bills/schemas/billPresetSchema";
import {
  BILL_STATUSES,
  BILL_STATUS_LABELS,
  PAYMENT_TYPES,
  PAYMENT_TYPE_LABELS,
  billSchema,
  currentMonthFortaleza,
  isCardInvoicePaymentType,
  maskBankCode,
  todayIsoFortaleza,
  type BillInput,
  type BillStatus,
  type CardInvoicePaymentType,
  type PaymentType,
} from "@/features/bills/schemas/billSchema";
import type { Category } from "@/features/categories/api/categoriesApi";
import type { Store } from "@/features/stores/api/storesApi";
import { clampDueDate } from "@/lib/dates";
import { centsToBRInput, normalizeDecimalInput, parseBRLToCents } from "@/lib/money";

export type TargetInvoiceOption =
  | { mode: "existing"; invoiceId: string }
  | { mode: "auto_create"; paymentType: CardInvoicePaymentType };

export type BillFormSubmitMeta = {
  recurring?: boolean;
  editScope?: RecurringEditScope;
  items?: BillItemInput[];
  purchaseEntries?: BillPurchaseEntryInput[];
  targetInvoice?: TargetInvoiceOption;
};

export interface CardInvoiceSummary {
  id: string;
  description: string;
  payment_type: CardInvoicePaymentType;
}

export type BillFormDraft = {
  description?: string;
  company?: string | null;
  store_id?: string | null;
  category_id?: string;
  amount_cents?: number | null;
  due_date?: string;
  reference_month?: string | null;
  payment_type?: PaymentType;
  nfe_url?: string | null;
  items?: DraftSubItem[];
};

type Props = {
  categories: Category[];
  stores?: Store[];
  banks?: Bank[];
  presets?: ReadonlyArray<BillPresetItem>;
  cardInvoices?: ReadonlyArray<CardInvoiceSummary>;
  initialBill?: Bill;
  initialDraft?: BillFormDraft;
  existingBills?: DuplicateBillCandidate[];
  onSubmit: (data: BillInput, meta?: BillFormSubmitMeta) => Promise<void> | void;
  onCancel?: () => void;
  isSubmitting?: boolean;
};

type FieldErrors = Partial<Record<string, string>>;

export function BillForm({
  categories,
  stores = [],
  banks = [],
  presets,
  cardInvoices = [],
  initialBill,
  initialDraft,
  existingBills = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
}: Props) {
  const [description, setDescription] = useState(
    initialBill?.description ?? initialDraft?.description ?? "",
  );
  const [company, setCompany] = useState(initialBill?.company ?? initialDraft?.company ?? "");
  const [storeId, setStoreId] = useState(initialBill?.store_id ?? initialDraft?.store_id ?? "");
  const [categoryId, setCategoryId] = useState(
    initialBill?.category_id ?? initialDraft?.category_id ?? categories[0]?.id ?? "",
  );
  const [amountText, setAmountText] = useState(
    initialBill
      ? centsToBRInput(initialBill.amount_cents)
      : initialDraft?.amount_cents
        ? centsToBRInput(initialDraft.amount_cents)
        : "",
  );
  const [dueDate, setDueDate] = useState(
    initialBill?.due_date ?? initialDraft?.due_date ?? todayIsoFortaleza(),
  );
  const [referenceMonth, setReferenceMonth] = useState(
    initialBill?.reference_month
      ? initialBill.reference_month.slice(0, 7)
      : initialDraft?.reference_month
        ? initialDraft.reference_month.slice(0, 7)
        : currentMonthFortaleza(),
  );
  const [paymentType, setPaymentType] = useState<PaymentType>(
    initialBill?.payment_type ?? initialDraft?.payment_type ?? "pix",
  );
  const [bankId, setBankId] = useState(initialBill?.bank_id ?? "");
  const [bank, setBank] = useState(initialBill?.bank ?? "");
  const [agency, setAgency] = useState(initialBill?.agency ?? "");
  const [accountNumber, setAccountNumber] = useState(initialBill?.account_number ?? "");
  const [status, setStatus] = useState<BillStatus>(initialBill?.status ?? "pending");
  const [paidAt, setPaidAt] = useState(initialBill?.paid_at ?? "");
  const [recurring, setRecurring] = useState(false);
  const [editScope, setEditScope] = useState<RecurringEditScope>("single");
  const [supermarketPayment, setSupermarketPayment] = useState<SupermarketPaymentMethod>(
    (initialBill?.supermarket_payment_method as SupermarketPaymentMethod | null) ?? "credit",
  );
  const [nfeUrl, setNfeUrl] = useState(initialBill?.nfe_url ?? initialDraft?.nfe_url ?? "");
  const [subItems, setSubItems] = useState<DraftSubItem[]>(initialDraft?.items ?? []);
  const [purchaseEntries, setPurchaseEntries] = useState<DraftPurchaseEntry[]>([]);
  const [targetInvoiceValue, setTargetInvoiceValue] = useState<string>(
    cardInvoices[0]?.id ?? "__auto_food_voucher__",
  );
  const [showMoreOptions, setShowMoreOptions] = useState<boolean>(
    Boolean(
      initialBill ||
        initialDraft?.company ||
        initialDraft?.reference_month ||
        initialDraft?.nfe_url,
    ),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isEditingRecurring = Boolean(initialBill?.recurring_rule_id);
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const matchedSelectedStore = stores.find((s) => s.id === storeId);
  const isSupermarket = isSupermarketExpense({
    categoryName: selectedCategory?.name,
    description,
    company,
    storeSubtype: matchedSelectedStore?.store_subtype,
  });
  const isCardInvoice = isCardInvoicePaymentType(paymentType);
  const requiresSupermarketInvoiceLink = !initialBill && isSupermarket && !isCardInvoice;
  const debitBanks = banks.filter((b) => b.has_debit_account);
  const creditBanks = banks.filter((b) => b.has_credit_card);

  const handleDebitBankSelect = (nextBankId: string) => {
    setBankId(nextBankId);
    const matched = debitBanks.find((b) => b.id === nextBankId);
    if (matched) {
      setBank(matched.name);
      setAgency(matched.agency ?? "");
      setAccountNumber(matched.account_number ?? "");
    }
  };

  const handleCreditBankSelect = (nextBankId: string) => {
    setBankId(nextBankId);
    const matched = creditBanks.find((b) => b.id === nextBankId);
    if (matched?.credit_card_due_day && !dueDate) {
      const [yearStr, monthStr] = currentMonthFortaleza().split("-");
      setDueDate(clampDueDate(Number(yearStr), Number(monthStr), matched.credit_card_due_day));
    }
  };

  const handlePaymentTypeChange = (nextType: PaymentType) => {
    setPaymentType(nextType);
    setBankId("");
    if (nextType !== "debit") {
      setBank("");
      setAgency("");
      setAccountNumber("");
      setErrors((prev) => {
        const next = { ...prev };
        delete next.bank;
        delete next.agency;
        delete next.account_number;
        return next;
      });
    }
  };

  const handleStatusChange = (nextStatus: BillStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "paid") {
      setPaidAt((prev) => prev || todayIsoFortaleza());
    } else {
      setPaidAt("");
    }
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const normalizedAmount = normalizeDecimalInput(amountText);
    const parsedCents = parseBRLToCents(normalizedAmount);
    const candidate = {
      description,
      company,
      category_id: categoryId,
      amount_cents: parsedCents ?? Number.NaN,
      payment_type: paymentType,
      bank: paymentType === "debit" ? bank : null,
      agency: paymentType === "debit" ? agency : null,
      account_number: paymentType === "debit" ? accountNumber : null,
      due_date: dueDate,
      reference_month: referenceMonth || null,
      status,
      paid_at: status === "paid" ? paidAt || todayIsoFortaleza() : null,
      ...(storeId ? { store_id: storeId } : {}),
      ...(bankId ? { bank_id: bankId } : {}),
      ...(isSupermarket
        ? { supermarket_payment_method: supermarketPayment, nfe_url: nfeUrl || null }
        : {}),
    };

    const result = billSchema.safeParse(candidate);
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      if (parsedCents === null) {
        nextErrors.amount_cents = "Informe um valor válido em reais (ex.: 120,50).";
      }
      setErrors(nextErrors);
      return;
    }

    if (requiresSupermarketInvoiceLink && !targetInvoiceValue) {
      setErrors({
        target_invoice:
          "Compras de supermercado, mercado ou padaria devem estar vinculadas a uma fatura de cartão (Crédito ou Alimentação Alelo).",
      });
      return;
    }

    setErrors({});

    if (existingBills.length > 0 && !requiresSupermarketInvoiceLink) {
      const duplicate = findDuplicateBill(result.data, existingBills, initialBill?.id);
      if (duplicate) {
        setSubmitError(
          "Já existe uma despesa cadastrada com a mesma descrição, valor, vencimento e mês de referência.",
        );
        return;
      }
    }

    const parsedItems = isSupermarket ? draftSubItemsToInputs(subItems) : [];
    const parsedPurchaseEntries = isCardInvoice
      ? draftPurchaseEntriesToInputs(purchaseEntries)
      : [];
    const targetInvoice: TargetInvoiceOption | undefined = requiresSupermarketInvoiceLink
      ? targetInvoiceValue === "__auto_food_voucher__"
        ? { mode: "auto_create", paymentType: "food_voucher" }
        : targetInvoiceValue === "__auto_credit__"
          ? { mode: "auto_create", paymentType: "credit" }
          : { mode: "existing", invoiceId: targetInvoiceValue }
      : undefined;

    const meta: BillFormSubmitMeta = {};
    if (isEditingRecurring) meta.editScope = editScope;
    else if (!initialBill && recurring) meta.recurring = true;
    if (parsedItems.length > 0) meta.items = parsedItems;
    if (parsedPurchaseEntries.length > 0) meta.purchaseEntries = parsedPurchaseEntries;
    if (targetInvoice) meta.targetInvoice = targetInvoice;

    try {
      if (Object.keys(meta).length > 0) {
        await onSubmit(result.data, meta);
      } else {
        await onSubmit(result.data);
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Não foi possível salvar a despesa.");
    }
  };

  const activePresets = presets && presets.length > 0 ? presets : DEFAULT_BILL_PRESETS;

  const applyPreset = (preset: BillPresetItem) => {
    // Reset complete form state before applying preset (Spec 018 / US-1)
    setDescription("");
    setCompany("");
    setStoreId("");
    setCategoryId(categories[0]?.id ?? "");
    setAmountText("");
    setDueDate(todayIsoFortaleza());
    setReferenceMonth(currentMonthFortaleza());
    setPaymentType("pix");
    setBankId("");
    setBank("");
    setAgency("");
    setAccountNumber("");
    setStatus("pending");
    setPaidAt("");
    setRecurring(false);
    setNfeUrl("");
    setSubItems([]);
    setErrors({});
    setSubmitError(null);

    // Apply preset fields
    setDescription(preset.description);
    const nextCompany = preset.company ?? "";
    setCompany(nextCompany);

    if (nextCompany) {
      const matchedStore = stores.find(
        (s) => normalizeBillText(s.name) === normalizeBillText(nextCompany),
      );
      setStoreId(matchedStore?.id ?? "");
    }

    if (preset.category_id && categories.some((c) => c.id === preset.category_id)) {
      setCategoryId(preset.category_id);
    } else if (preset.defaultCategoryName) {
      const matchedCat = categories.find(
        (c) => normalizeBillText(c.name) === normalizeBillText(preset.defaultCategoryName!),
      );
      if (matchedCat) {
        setCategoryId(matchedCat.id);
      }
    }

    setPaymentType(preset.payment_type);
    if (preset.payment_type === "credit" && nextCompany) {
      const matchedCreditBank = creditBanks.find(
        (b) => normalizeBillText(b.name) === normalizeBillText(nextCompany),
      );
      if (matchedCreditBank) {
        setBankId(matchedCreditBank.id);
        if (matchedCreditBank.credit_card_due_day) {
          const [yearStr, monthStr] = currentMonthFortaleza().split("-");
          setDueDate(
            clampDueDate(Number(yearStr), Number(monthStr), matchedCreditBank.credit_card_due_day),
          );
        }
      }
    }
  };

  return (
    <form onSubmit={(e) => void handleFormSubmit(e)} className="space-y-4" noValidate>
      {!initialBill && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Modelos pré-definidos</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Despesas pré-definidas">
            {activePresets.map((preset) => (
              <IconTooltipButton
                key={preset.id}
                label={preset.label}
                variant="outline"
                icon={renderPresetIcon(preset.icon)}
                onClick={() => applyPreset(preset)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="bill-description">Descrição *</Label>
          <Input
            id="bill-description"
            maxLength={120}
            value={description}
            aria-invalid={Boolean(errors.description)}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: Aluguel, Internet, Supermercado"
          />
          {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bill-category">Categoria *</Label>
          <select
            id="bill-category"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={categoryId}
            aria-invalid={Boolean(errors.category_id)}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.length === 0 && <option value="">Nenhuma categoria disponível</option>}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category_id && <p className="text-sm text-destructive">{errors.category_id}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bill-amount">Valor (R$) *</Label>
          <Input
            id="bill-amount"
            inputMode="decimal"
            value={amountText}
            aria-invalid={Boolean(errors.amount_cents)}
            onChange={(e) => setAmountText(e.target.value)}
            onBlur={() => setAmountText((prev) => normalizeDecimalInput(prev))}
            placeholder="0,00"
          />
          {errors.amount_cents && (
            <p className="text-sm text-destructive">{errors.amount_cents}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bill-due-date">Vencimento *</Label>
          <Input
            id="bill-due-date"
            type="date"
            value={dueDate}
            aria-invalid={Boolean(errors.due_date)}
            onChange={(e) => setDueDate(e.target.value)}
          />
          {errors.due_date && <p className="text-sm text-destructive">{errors.due_date}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bill-payment-type">Tipo de pagamento *</Label>
          <select
            id="bill-payment-type"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={paymentType}
            onChange={(e) => handlePaymentTypeChange(e.target.value as PaymentType)}
          >
            {PAYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {PAYMENT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!initialBill && (
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={showMoreOptions}
            onClick={() => setShowMoreOptions((prev) => !prev)}
            className="px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {showMoreOptions ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {showMoreOptions ? "Menos opções" : "Mais opções"}
          </Button>
        </div>
      )}

      {(showMoreOptions || Boolean(initialBill)) && (
        <div className="grid gap-4 rounded-md border bg-muted/20 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bill-company">Empresa / Loja</Label>
            <StoreAutocomplete
              id="bill-company"
              value={company}
              stores={stores}
              placeholder="Opcional"
              onChange={(nextCompany, matchedId) => {
                setCompany(nextCompany);
                setStoreId(matchedId);
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bill-reference-month">Mês/Ano de referência</Label>
            <Input
              id="bill-reference-month"
              type="month"
              value={referenceMonth}
              aria-invalid={Boolean(errors.reference_month)}
              onChange={(e) => setReferenceMonth(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Opcional: se vazio, usa o mês do vencimento.
            </p>
            {errors.reference_month && (
              <p className="text-sm text-destructive">{errors.reference_month}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bill-status">Status *</Label>
            <select
              id="bill-status"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={status}
              onChange={(e) => handleStatusChange(e.target.value as BillStatus)}
            >
              {BILL_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {BILL_STATUS_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          {status === "paid" && (
            <div className="space-y-1.5">
              <Label htmlFor="bill-paid-at">Data de pagamento</Label>
              <Input
                id="bill-paid-at"
                type="date"
                value={paidAt}
                aria-invalid={Boolean(errors.paid_at)}
                onChange={(e) => setPaidAt(e.target.value)}
              />
              {errors.paid_at && <p className="text-sm text-destructive">{errors.paid_at}</p>}
            </div>
          )}

          {!initialBill && (
            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                id="bill-recurring"
                type="checkbox"
                className="h-4 w-4 rounded border-input"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
              />
              <Label htmlFor="bill-recurring" className="font-normal">
                Recorrente (gerar automaticamente todo mês)
              </Label>
            </div>
          )}
        </div>
      )}

      {requiresSupermarketInvoiceLink && (
        <div className="space-y-2 rounded-md border border-primary/40 bg-primary/5 p-4">
          <Label htmlFor="bill-target-invoice">
            Fatura de cartão vinculada (*supermercado) *
          </Label>
          <p className="text-xs text-muted-foreground">
            Compras de supermercado, mercado ou padaria devem pertencer a uma fatura de Cartão de
            Crédito ou Alimentação (Alelo).
          </p>
          <select
            id="bill-target-invoice"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={targetInvoiceValue}
            aria-invalid={Boolean(errors.target_invoice)}
            onChange={(e) => setTargetInvoiceValue(e.target.value)}
          >
            <option value="">Selecione uma fatura...</option>
            {cardInvoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.description} ({PAYMENT_TYPE_LABELS[inv.payment_type]})
              </option>
            ))}
            <option value="__auto_food_voucher__">
              + Criar fatura Alimentação (Alelo) automaticamente
            </option>
            <option value="__auto_credit__">
              + Criar fatura Cartão de Crédito automaticamente
            </option>
          </select>
          {errors.target_invoice && (
            <p className="text-sm text-destructive">{errors.target_invoice}</p>
          )}
        </div>
      )}

      {isCardInvoice && (
        <CardInvoiceEntriesSection
          entries={purchaseEntries}
          onEntriesChange={setPurchaseEntries}
          onApplySumToInvoiceTotal={(sumCents) => setAmountText(centsToBRInput(sumCents))}
        />
      )}

      {paymentType === "credit" && creditBanks.length > 0 && (
        <div className="space-y-1.5 rounded-md border bg-muted/30 p-4">
          <Label htmlFor="bill-credit-bank">Cartão de crédito cadastrado</Label>
          <select
            id="bill-credit-bank"
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={bankId}
            onChange={(e) => handleCreditBankSelect(e.target.value)}
          >
            <option value="">Selecionar cartão (opcional)</option>
            {creditBanks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.credit_card_label ? ` (${b.credit_card_label})` : ""} — vence dia{" "}
                {b.credit_card_due_day}
              </option>
            ))}
          </select>
        </div>
      )}

      {paymentType === "debit" && (
        <div className="space-y-3 rounded-md border bg-muted/30 p-4">
          {debitBanks.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="bill-debit-bank">Conta bancária cadastrada</Label>
              <select
                id="bill-debit-bank"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={bankId}
                onChange={(e) => handleDebitBankSelect(e.target.value)}
              >
                <option value="">Informar manualmente</option>
                {debitBanks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} · Ag. {maskBankCode(b.agency)} · Conta {maskBankCode(b.account_number)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="bill-bank">Banco *</Label>
              <Input
                id="bill-bank"
                value={bank}
                aria-invalid={Boolean(errors.bank)}
                onChange={(e) => setBank(e.target.value)}
              />
              {errors.bank && <p className="text-sm text-destructive">{errors.bank}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bill-agency">Agência *</Label>
              <Input
                id="bill-agency"
                value={agency}
                aria-invalid={Boolean(errors.agency)}
                onChange={(e) => setAgency(e.target.value)}
              />
              {errors.agency && <p className="text-sm text-destructive">{errors.agency}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bill-account">Conta *</Label>
              <Input
                id="bill-account"
                value={accountNumber}
                aria-invalid={Boolean(errors.account_number)}
                onChange={(e) => setAccountNumber(e.target.value)}
              />
              {errors.account_number && (
                <p className="text-sm text-destructive">{errors.account_number}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {isSupermarket && (
        <SupermarketItemsSection
          supermarketPayment={supermarketPayment}
          onSupermarketPaymentChange={setSupermarketPayment}
          nfeUrl={nfeUrl}
          onNfeUrlChange={setNfeUrl}
          items={subItems}
          onItemsChange={setSubItems}
          billAmountCents={parseBRLToCents(amountText)}
          onApplySumToBillTotal={(sumCents) => setAmountText(centsToBRInput(sumCents))}
          onNfeImported={({ marketName, issuedDate, totalCents }) => {
            if (marketName) {
              setCompany(marketName);
              const match = stores.find(
                (s) =>
                  marketName.toLowerCase().includes(s.name.toLowerCase()) ||
                  s.name.toLowerCase().includes(marketName.toLowerCase()),
              );
              if (match) setStoreId(match.id);
              if (!description.trim()) setDescription(`Supermercado ${marketName}`);
            }
            if (issuedDate) setDueDate(issuedDate);
            if (totalCents) setAmountText(centsToBRInput(totalCents));
          }}
        />
      )}

      {isEditingRecurring && (
        <fieldset className="space-y-2 rounded-md border bg-muted/30 p-3">
          <legend className="px-1 text-sm font-medium">Aplicar alterações em</legend>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="recurring-edit-scope"
                value="single"
                checked={editScope === "single"}
                onChange={() => setEditScope("single")}
              />
              Só este lançamento
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="recurring-edit-scope"
                value="future"
                checked={editScope === "future"}
                onChange={() => setEditScope("future")}
              />
              Este e os futuros pendentes
            </label>
          </div>
        </fieldset>
      )}

      {submitError && (
        <p role="alert" className="text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar despesa"}
        </Button>
      </div>
    </form>
  );
}
