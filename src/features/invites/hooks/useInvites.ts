import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createInviteCode,
  listInviteCodes,
  revokeInviteCode,
} from "@/features/invites/api/invitesApi";

export const INVITE_CODES_QUERY_KEY = ["invite_codes"] as const;

export function useInviteCodes(enabled = true) {
  return useQuery({
    queryKey: INVITE_CODES_QUERY_KEY,
    queryFn: listInviteCodes,
    enabled,
  });
}

export function useCreateInviteCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { expires_at: string }) => createInviteCode(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INVITE_CODES_QUERY_KEY });
    },
  });
}

export function useRevokeInviteCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => revokeInviteCode(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INVITE_CODES_QUERY_KEY });
    },
  });
}
