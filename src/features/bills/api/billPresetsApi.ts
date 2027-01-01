import {
  billPresetSchema,
  type BillPresetIconName,
  type BillPresetInput,
} from "@/features/bills/schemas/billPresetSchema";
import type { PaymentType } from "@/features/bills/schemas/billSchema";
import { mapPostgrestError } from "@/lib/apiError";
import { getSupabase } from "@/lib/supabase";

export interface BillPresetRecord {
  id: string;
  user_id: string;
  label: string;
  icon: BillPresetIconName;
  description: string;
  company: string | null;
  category_id: string | null;
  payment_type: PaymentType;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

const COLUMNS =
  "id, user_id, label, icon, description, company, category_id, payment_type, is_default, created_at, updated_at";

function toPresetError(error: { code: string }): Error {
  return mapPostgrestError(error, {
    fallback: "Não foi possível concluir a operação no modelo pré-definido. Tente novamente.",
    unique: "Já existe um modelo pré-definido com este nome.",
    foreignKey: "Categoria inválida para o modelo pré-definido.",
  });
}

export async function listBillPresets(): Promise<BillPresetRecord[]> {
  const { data, error } = await getSupabase()
    .from("bill_presets")
    .select(COLUMNS)
    .order("is_default", { ascending: false })
    .order("label", { ascending: true });

  if (error) {
    throw toPresetError(error);
  }
  return (data ?? []) as BillPresetRecord[];
}

export async function createBillPreset(input: BillPresetInput): Promise<BillPresetRecord> {
  const parsed = billPresetSchema.parse(input);
  const { data, error } = await getSupabase()
    .from("bill_presets")
    .insert({
      label: parsed.label,
      icon: parsed.icon,
      description: parsed.description,
      company: parsed.company,
      category_id: parsed.category_id,
      payment_type: parsed.payment_type,
      is_default: false,
    })
    .select(COLUMNS)
    .single();

  if (error) {
    throw toPresetError(error);
  }
  return data as BillPresetRecord;
}

export async function updateBillPreset(
  id: string,
  input: BillPresetInput,
): Promise<BillPresetRecord> {
  const parsed = billPresetSchema.parse(input);
  const { data, error } = await getSupabase()
    .from("bill_presets")
    .update({
      label: parsed.label,
      icon: parsed.icon,
      description: parsed.description,
      company: parsed.company,
      category_id: parsed.category_id,
      payment_type: parsed.payment_type,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(COLUMNS)
    .single();

  if (error) {
    throw toPresetError(error);
  }
  return data as BillPresetRecord;
}

export async function deleteBillPreset(id: string): Promise<void> {
  const { error } = await getSupabase().from("bill_presets").delete().eq("id", id);
  if (error) {
    throw toPresetError(error);
  }
}
