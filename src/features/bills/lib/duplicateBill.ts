export interface DuplicateBillCandidate {
  id?: string;
  description: string;
  amount_cents: number;
  due_date: string;
  reference_month?: string | null;
}

export function normalizeBillText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

export function normalizeBillReferenceMonth(
  referenceMonth: string | null | undefined,
  dueDate: string,
): string {
  const trimmed = (referenceMonth ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed.slice(0, 7);
  }
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return dueDate.slice(0, 7);
}

export function buildBillDuplicateKey(bill: DuplicateBillCandidate): string {
  const description = normalizeBillText(bill.description);
  const refMonth = normalizeBillReferenceMonth(bill.reference_month, bill.due_date);
  return `${description}|${bill.amount_cents}|${bill.due_date}|${refMonth}`;
}

export function findDuplicateBill<T extends DuplicateBillCandidate>(
  candidate: DuplicateBillCandidate,
  existingBills: ReadonlyArray<T>,
  ignoreId?: string,
): T | undefined {
  const candidateKey = buildBillDuplicateKey(candidate);
  return existingBills.find((bill) => {
    if (ignoreId && bill.id === ignoreId) return false;
    return buildBillDuplicateKey(bill) === candidateKey;
  });
}
