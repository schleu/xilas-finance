import {
  HOME_CARD_IDS,
  homeCardPreferencesSchema,
  type HomeCardId,
} from "@/features/dashboard/schemas/homeCardsSchema";
import { getSupabase } from "@/lib/supabase";

const VALID_IDS = new Set<string>(HOME_CARD_IDS);

export async function getHiddenHomeCards(): Promise<HomeCardId[]> {
  try {
    const { data, error } = await getSupabase()
      .from("user_home_preferences")
      .select("hidden_cards")
      .maybeSingle();
    if (error || !data) return [];
    const raw = Array.isArray((data as { hidden_cards?: unknown }).hidden_cards)
      ? ((data as { hidden_cards: string[] }).hidden_cards ?? [])
      : [];
    return raw.filter((id): id is HomeCardId => VALID_IDS.has(id));
  } catch {
    return [];
  }
}

export async function saveHiddenHomeCards(hiddenCards: HomeCardId[]): Promise<HomeCardId[]> {
  const parsed = homeCardPreferencesSchema.parse({ hidden_cards: hiddenCards });
  const { data: userData } = await getSupabase().auth.getUser();
  const userId = userData?.user?.id;
  if (!userId) {
    throw new Error("Sessão inválida para salvar preferências da Home.");
  }

  const { data, error } = await getSupabase()
    .from("user_home_preferences")
    .upsert(
      {
        user_id: userId,
        hidden_cards: parsed.hidden_cards,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    )
    .select("hidden_cards")
    .single();

  if (error) {
    throw new Error("Não foi possível salvar a visibilidade dos cards da Home.");
  }
  return ((data as { hidden_cards?: HomeCardId[] } | null)?.hidden_cards ?? parsed.hidden_cards);
}
