import { Ban, Check, Copy, KeyRound, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InviteCode } from "@/features/invites/api/invitesApi";
import {
  useCreateInviteCode,
  useInviteCodes,
  useRevokeInviteCode,
} from "@/features/invites/hooks/useInvites";

type ExpirationPreset = "1h" | "24h" | "7d" | "30d" | "custom";

function computeExpirationIso(preset: ExpirationPreset, customDateTime: string): string | null {
  if (preset === "custom") {
    if (!customDateTime) return null;
    const parsed = new Date(customDateTime);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toISOString();
  }
  const hoursMap: Record<Exclude<ExpirationPreset, "custom">, number> = {
    "1h": 1,
    "24h": 24,
    "7d": 24 * 7,
    "30d": 24 * 30,
  };
  return new Date(Date.now() + hoursMap[preset] * 60 * 60 * 1000).toISOString();
}

function formatExpiration(iso: string | null): string {
  if (!iso) return "Sem expiração";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Fortaleza",
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getInviteStatus(invite: InviteCode): { label: string; tone: "active" | "expired" | "revoked" } {
  if (!invite.is_active) return { label: "Revogado", tone: "revoked" };
  if (invite.expires_at && Date.parse(invite.expires_at) <= Date.now()) {
    return { label: "Expirado", tone: "expired" };
  }
  return { label: "Ativo", tone: "active" };
}

export function InvitesSection() {
  const { data: invites = [], isLoading, error: loadError } = useInviteCodes(true);
  const createMutation = useCreateInviteCode();
  const revokeMutation = useRevokeInviteCode();
  const [expirationPreset, setExpirationPreset] = useState<ExpirationPreset>("7d");
  const [customExpiration, setCustomExpiration] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setActionError(null);
    const expiresAt = computeExpirationIso(expirationPreset, customExpiration);
    if (!expiresAt) {
      setActionError("Informe uma data e hora de expiração válida.");
      return;
    }
    try {
      await createMutation.mutateAsync({ expires_at: expiresAt });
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
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Códigos de convite
          </CardTitle>
          <CardDescription>
            Gere códigos com tempo de expiração para convidados acessarem a demonstração (Seu Zé)
            ou criarem sua própria conta.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <Label htmlFor="invite-expiration-preset" className="text-xs">
              Expiração
            </Label>
            <select
              id="invite-expiration-preset"
              value={expirationPreset}
              onChange={(e) => setExpirationPreset(e.target.value as ExpirationPreset)}
              className="flex h-9 rounded-md border border-input bg-background px-2.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="1h">1 hora</option>
              <option value="24h">24 horas</option>
              <option value="7d">7 dias</option>
              <option value="30d">30 dias</option>
              <option value="custom">Data personalizada</option>
            </select>
          </div>

          {expirationPreset === "custom" && (
            <div className="space-y-1">
              <Label htmlFor="invite-expiration-custom" className="text-xs">
                Expira em
              </Label>
              <Input
                id="invite-expiration-custom"
                type="datetime-local"
                value={customExpiration}
                onChange={(e) => setCustomExpiration(e.target.value)}
                className="h-9 w-auto"
              />
            </div>
          )}

          <Button
            type="button"
            size="sm"
            disabled={createMutation.isPending}
            onClick={() => void handleGenerate()}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Gerar convite
          </Button>
        </div>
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
          <TableSkeleton rows={3} columns={5} label="Carregando códigos de convite..." />
        ) : invites.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhum código de convite gerado ainda. Selecione a expiração e clique em &ldquo;Gerar
            convite&rdquo; para criar o primeiro.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expira em</TableHead>
                <TableHead>Usos (Demo / Contas)</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invites.map((invite) => {
                const status = getInviteStatus(invite);
                return (
                  <TableRow key={invite.id}>
                    <TableCell className="font-mono font-semibold">{invite.code}</TableCell>
                    <TableCell>
                      <span
                        className={
                          status.tone === "active"
                            ? "inline-flex rounded-full bg-income-soft px-2 py-0.5 text-xs font-medium text-income"
                            : status.tone === "expired"
                              ? "inline-flex rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300"
                              : "inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        }
                      >
                        {status.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatExpiration(invite.expires_at)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {invite.demo_uses} / {invite.signup_uses}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={
                            copiedId === invite.id
                              ? `Código ${invite.code} copiado`
                              : `Copiar código ${invite.code}`
                          }
                          onClick={() => void handleCopy(invite.id, invite.code)}
                        >
                          {copiedId === invite.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-income" aria-hidden="true" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copiar
                            </>
                          )}
                        </Button>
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
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
