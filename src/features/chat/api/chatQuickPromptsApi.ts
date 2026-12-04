import type { PostgrestError } from "@supabase/supabase-js";
import { chatQuickPromptSchema } from "@/features/chat/schemas/chatQuickPromptSchema";
import { getSupabase } from "@/lib/supabase";

export interface ChatQuickPrompt {
  id: string;
  user_id: string;
  prompt: string;
  sort_order: number;
  created_at: string;
}

export const FALLBACK_QUICK_PROMPTS: readonly string[] = [
  "Quais despesas vencem esta semana?",
  "Quanto gastei por categoria este mês?",
  "Adicionar 200 em conta de água",
];

function toPortugueseError(error: PostgrestError): Error {
  void error;
  return new Error("Não foi possível atualizar a pergunta rápida. Tente novamente.");
}

export async function listChatQuickPrompts(): Promise<ChatQuickPrompt[]> {
  const { data, error } = await getSupabase()
    .from("chat_quick_prompts")
    .select("id, user_id, prompt, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw toPortugueseError(error);
  return (data ?? []) as ChatQuickPrompt[];
}

export async function createChatQuickPrompt(
  prompt: string,
  sortOrder = 0,
): Promise<ChatQuickPrompt> {
  const parsed = chatQuickPromptSchema.parse({ prompt });
  const { data, error } = await getSupabase()
    .from("chat_quick_prompts")
    .insert({ prompt: parsed.prompt, sort_order: sortOrder })
    .select("id, user_id, prompt, sort_order, created_at")
    .single();
  if (error) throw toPortugueseError(error);
  return data as ChatQuickPrompt;
}

export async function updateChatQuickPrompt(id: string, prompt: string): Promise<ChatQuickPrompt> {
  const parsed = chatQuickPromptSchema.parse({ prompt });
  const { data, error } = await getSupabase()
    .from("chat_quick_prompts")
    .update({ prompt: parsed.prompt })
    .eq("id", id)
    .select("id, user_id, prompt, sort_order, created_at")
    .single();
  if (error) throw toPortugueseError(error);
  return data as ChatQuickPrompt;
}

export async function deleteChatQuickPrompt(id: string): Promise<void> {
  const { error } = await getSupabase().from("chat_quick_prompts").delete().eq("id", id);
  if (error) throw toPortugueseError(error);
}

export async function reorderChatQuickPrompts(orderedIds: string[]): Promise<void> {
  const supabase = getSupabase();
  for (let index = 0; index < orderedIds.length; index += 1) {
    const id = orderedIds[index]!;
    const { error } = await supabase
      .from("chat_quick_prompts")
      .update({ sort_order: index })
      .eq("id", id);
    if (error) throw toPortugueseError(error);
  }
}
