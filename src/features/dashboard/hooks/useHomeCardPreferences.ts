import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getHiddenHomeCards,
  saveHiddenHomeCards,
} from "@/features/dashboard/api/homePreferencesApi";
import type { HomeCardId } from "@/features/dashboard/schemas/homeCardsSchema";

export const HOME_PREFERENCES_QUERY_KEY = ["home_card_preferences"] as const;

export function useHiddenHomeCards() {
  return useQuery({
    queryKey: HOME_PREFERENCES_QUERY_KEY,
    queryFn: getHiddenHomeCards,
    staleTime: 60_000,
  });
}

export function useSaveHiddenHomeCards() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (hiddenCards: HomeCardId[]) => saveHiddenHomeCards(hiddenCards),
    onSuccess: (next) => {
      queryClient.setQueryData(HOME_PREFERENCES_QUERY_KEY, next);
    },
  });
}
