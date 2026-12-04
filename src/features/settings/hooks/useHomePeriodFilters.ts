import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createHomePeriodFilter,
  deleteHomePeriodFilter,
  listHomePeriodFilters,
  updateHomePeriodFilter,
} from "@/features/settings/api/homePeriodFiltersApi";
import type { HomePeriodFilterInput } from "@/features/settings/schemas/homePeriodFilterSchema";

export const HOME_PERIOD_FILTERS_QUERY_KEY = ["home_period_filters"] as const;

export function useHomePeriodFilters() {
  return useQuery({
    queryKey: HOME_PERIOD_FILTERS_QUERY_KEY,
    queryFn: listHomePeriodFilters,
  });
}

export function useCreateHomePeriodFilter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, sortOrder }: { input: HomePeriodFilterInput; sortOrder?: number }) =>
      createHomePeriodFilter(input, sortOrder),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HOME_PERIOD_FILTERS_QUERY_KEY });
    },
  });
}

export function useUpdateHomePeriodFilter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: HomePeriodFilterInput }) =>
      updateHomePeriodFilter(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HOME_PERIOD_FILTERS_QUERY_KEY });
    },
  });
}

export function useDeleteHomePeriodFilter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHomePeriodFilter(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HOME_PERIOD_FILTERS_QUERY_KEY });
    },
  });
}
