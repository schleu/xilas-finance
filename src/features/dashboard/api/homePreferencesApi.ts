import {
  HOME_CARD_IDS,
  homeCardPreferencesSchema,
  type HomeCardId,
} from "@/features/dashboard/schemas/homeCardsSchema";
import { getSupabase } from "@/lib/supabase";

const VALID_IDS = new Set<string>(HOME_CARD_IDS);
const LOCAL_STORAGE_KEY = "xilas:home-hidden-cards";

function readLocalFallback(): HomeCardId[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is HomeCardId => typeof id === "string" && VALID_IDS.has(id));
  } catch {
    return [];
  }
}

function writeLocalFallback(cards: HomeCardId[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // ignore storage restrictions
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /user_home_preferences/i.test(error.message ?? "")
  );
}

export async function getHiddenHomeCards(): Promise<HomeCardId[]> {
  try {
    const { data, error } = await getSupabase()
      .from("user_home_preferences")
      .select("hidden_cards")
      .maybeSingle();
    if (error) {
      return readLocalFallback();
    }
    if (!data) {
      return readLocalFallback();
    }
    const raw = Array.isArray((data as { hidden_cards?: unknown }).hidden_cards)
      ? ((data as { hidden_cards: string[] }).hidden_cards ?? [])
      : [];
    const valid = raw.filter((id): id is HomeCardId => VALID_IDS.has(id));
    writeLocalFallback(valid);
    return valid;
  } catch {
    return readLocalFallback();
  }
}

export async function saveHiddenHomeCards(hiddenCards: HomeCardId[]): Promise<HomeCardId[]> {
  const parsed = homeCardPreferencesSchema.parse({ hidden_cards: hiddenCards });
  writeLocalFallback(parsed.hidden_cards);

  const { data: userData } = await getSupabase().auth.getUser();
  const userId = userData?.user?.id;
  if (!userId) {
    return parsed.hidden_cards;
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
    if (isMissingTableError(error)) {
      // Migration ainda não aplicada no banco remoto: mantém salvo localmente sem quebrar a UX
      return parsed.hidden_cards;
    }
    throw new Error("Não foi possível salvar a visibilidade dos cards da Home.");
  }

  const saved =
    (data as { hidden_cards?: HomeCardId[] } | null)?.hidden_cards ?? parsed.hidden_cards;
  writeLocalFallback(saved);
  return saved;
}
