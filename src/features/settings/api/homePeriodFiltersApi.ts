import type { PostgrestError } from "@supabase/supabase-js";
import {
  homePeriodFilterSchema,
  type HomePeriodFilterInput,
} from "@/features/settings/schemas/homePeriodFilterSchema";
import { getSupabase } from "@/lib/supabase";

export interface HomePeriodFilter {
  id: string;
  user_id: string;
  label: string;
  months_count: number;
  is_default: boolean;
  sort_order: number;
  created_at: string;
}

export const DEFAULT_HOME_PERIOD_FILTERS: ReadonlyArray<
  Pick<HomePeriodFilter, "id" | "label" | "months_count" | "is_default" | "sort_order">
> = [
  { id: "default-1", label: "Mês atual", months_count: 1, is_default: true, sort_order: 0 },
  { id: "default-6", label: "6 meses", months_count: 6, is_default: false, sort_order: 1 },
  { id: "default-12", label: "1 ano (12 meses)", months_count: 12, is_default: false, sort_order: 2 },
];

function toPortugueseError(error: PostgrestError): Error {
  if (error.code === "23505") {
    return new Error("Já existe um filtro de tempo com esta quantidade de meses.");
  }
  return new Error("Não foi possível salvar o filtro de tempo. Tente novamente.");
}

export async function listHomePeriodFilters(): Promise<HomePeriodFilter[]> {
  const { data, error } = await getSupabase()
    .from("home_period_filters")
    .select("id, user_id, label, months_count, is_default, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("months_count", { ascending: true });
  if (error) throw toPortugueseError(error);
  return (data ?? []) as HomePeriodFilter[];
}

export async function createHomePeriodFilter(
  input: HomePeriodFilterInput,
  sortOrder = 0,
): Promise<HomePeriodFilter> {
  const parsed = homePeriodFilterSchema.parse(input);
  const { data, error } = await getSupabase()
    .from("home_period_filters")
    .insert({ ...parsed, sort_order: sortOrder })
    .select("id, user_id, label, months_count, is_default, sort_order, created_at")
    .single();
  if (error) throw toPortugueseError(error);
  return data as HomePeriodFilter;
}

export async function updateHomePeriodFilter(
  id: string,
  input: HomePeriodFilterInput,
): Promise<HomePeriodFilter> {
  const parsed = homePeriodFilterSchema.parse(input);
  const { data, error } = await getSupabase()
    .from("home_period_filters")
    .update(parsed)
    .eq("id", id)
    .select("id, user_id, label, months_count, is_default, sort_order, created_at")
    .single();
  if (error) throw toPortugueseError(error);
  return data as HomePeriodFilter;
}

export async function deleteHomePeriodFilter(id: string): Promise<void> {
  const { error } = await getSupabase().from("home_period_filters").delete().eq("id", id);
  if (error) throw toPortugueseError(error);
}
