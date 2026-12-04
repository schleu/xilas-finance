import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBillPreset,
  deleteBillPreset,
  listBillPresets,
  updateBillPreset,
} from "@/features/bills/api/billPresetsApi";
import type { BillPresetInput } from "@/features/bills/schemas/billPresetSchema";

export const BILL_PRESETS_QUERY_KEY = ["bill_presets"] as const;

export function useBillPresets() {
  return useQuery({
    queryKey: BILL_PRESETS_QUERY_KEY,
    queryFn: listBillPresets,
  });
}

export function useCreateBillPreset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BillPresetInput) => createBillPreset(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BILL_PRESETS_QUERY_KEY });
    },
  });
}

export function useUpdateBillPreset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BillPresetInput }) =>
      updateBillPreset(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BILL_PRESETS_QUERY_KEY });
    },
  });
}

export function useDeleteBillPreset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBillPreset(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BILL_PRESETS_QUERY_KEY });
    },
  });
}
