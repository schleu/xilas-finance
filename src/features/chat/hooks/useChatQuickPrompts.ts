import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createChatQuickPrompt,
  deleteChatQuickPrompt,
  listChatQuickPrompts,
  reorderChatQuickPrompts,
  updateChatQuickPrompt,
} from "@/features/chat/api/chatQuickPromptsApi";

export const CHAT_QUICK_PROMPTS_QUERY_KEY = ["chat_quick_prompts"] as const;

export function useChatQuickPrompts() {
  return useQuery({
    queryKey: CHAT_QUICK_PROMPTS_QUERY_KEY,
    queryFn: listChatQuickPrompts,
  });
}

export function useCreateChatQuickPrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ prompt, sortOrder }: { prompt: string; sortOrder?: number }) =>
      createChatQuickPrompt(prompt, sortOrder),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAT_QUICK_PROMPTS_QUERY_KEY });
    },
  });
}

export function useUpdateChatQuickPrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, prompt }: { id: string; prompt: string }) =>
      updateChatQuickPrompt(id, prompt),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAT_QUICK_PROMPTS_QUERY_KEY });
    },
  });
}

export function useDeleteChatQuickPrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteChatQuickPrompt(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAT_QUICK_PROMPTS_QUERY_KEY });
    },
  });
}

export function useReorderChatQuickPrompts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderChatQuickPrompts(orderedIds),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAT_QUICK_PROMPTS_QUERY_KEY });
    },
  });
}
