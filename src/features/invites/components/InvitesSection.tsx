import { Ban, Check, Copy, KeyRound, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { TableSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useCreateInviteCode,
  useInviteCodes,
  useRevokeInviteCode,
} from "@/features/invites/hooks/useInvites";

export function InvitesSection() {
  const { data: invites = [], isLoading, error: loadError } = useInviteCodes(true);
  const createMutation = useCreateInviteCode();
  const revokeMutation = useRevokeInviteCode();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setActionError(null);
    try {
      await createMutation.mutateAsync();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível gerar o código de convite.",
      );
    }
  };

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setActionError("Não foi possível copiar o código automaticamente.");
    }
  };

  const handleRevoke = async (id: string) => {
    setActionError(null);
    try {
      await revokeMutation.mutateAsync(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível revogar o código de convite.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Códigos de convite
          </CardTitle>
          <CardDescription>
            Gere códigos para convidados acessarem a demonstração (Seu Zé) ou criarem sua própria conta.
          </CardDescription>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={createMutation.isPending}
          onClick={() => void handleGenerate()}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Gerar convite
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível carregar os códigos de convite.
          </p>
        )}

        {actionError && (
          <p role="alert" className="text-sm text-destructive">
            {actionError}
          </p>
        )}

        {isLoading ? (
          <TableSkeleton rows={3} columns={4} label="Carregando códigos de convite..." />
        ) : invites.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhum código de convite gerado ainda. Clique em &ldquo;Gerar convite&rdquo; para criar o primeiro.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Usos (Demo / Contas)</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invites.map((invite) => (
                <TableRow key={invite.id}>
                  <TableCell className="font-mono font-semibold">{invite.code}</TableCell>
                  <TableCell>
                    <span
                      className={
                        invite.is_active
                          ? "inline-flex rounded-full bg-income-soft px-2 py-0.5 text-xs font-medium text-income"
                          : "inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      }
                    >
                      {invite.is_active ? "Ativo" : "Revogado"}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {invite.demo_uses} / {invite.signup_uses}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <IconTooltipButton
                        label={copiedId === invite.id ? "Código copiado" : `Copiar ${invite.code}`}
                        icon={
                          copiedId === invite.id ? (
                            <Check className="h-4 w-4 text-income" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )
                        }
                        onClick={() => void handleCopy(invite.id, invite.code)}
                      />
                      {invite.is_active && (
                        <IconTooltipButton
                          label={`Revogar ${invite.code}`}
                          icon={<Ban className="h-4 w-4 text-destructive" aria-hidden="true" />}
                          disabled={revokeMutation.isPending}
                          onClick={() => void handleRevoke(invite.id)}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
