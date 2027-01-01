import type { PostgrestError } from "@supabase/supabase-js";
import { z } from "zod";

export interface PostgrestErrorMessages {
  fallback: string;
  unique?: string;
  foreignKey?: string;
  check?: string;
  permission?: string;
  notFound?: string;
}

const HTTP_STATUS_MESSAGES: Readonly<Record<number, string>> = {
  400: "Dados inválidos. Verifique as informações enviadas.",
  401: "Sessão expirada ou ausente. Faça login novamente.",
  403: "Você não tem permissão para realizar esta ação.",
  404: "O recurso solicitado não foi encontrado.",
  422: "Não foi possível processar os dados informados.",
  429: "Muitas tentativas seguidas. Aguarde um instante e tente novamente.",
  500: "Erro interno no servidor. Tente novamente mais tarde.",
  502: "Não foi possível se comunicar com o serviço externo. Tente novamente.",
  503: "Serviço temporariamente indisponível. Tente novamente em instantes.",
  504: "O servidor demorou para responder. Tente novamente.",
};

/**
 * Converte erros do PostgREST/Supabase em mensagens amigáveis em pt-BR,
 * sem vazar `error.message` técnico ou estrutura do banco na interface.
 */
export function mapPostgrestError(
  error: Pick<PostgrestError, "code"> | null | undefined,
  messages: PostgrestErrorMessages,
): Error {
  const code = error?.code;
  if (code === "23505" && messages.unique) {
    return new Error(messages.unique);
  }
  if (code === "23503" && messages.foreignKey) {
    return new Error(messages.foreignKey);
  }
  if (code === "23514" && messages.check) {
    return new Error(messages.check);
  }
  if (code === "42501") {
    return new Error(messages.permission ?? "Você não tem permissão para realizar esta ação.");
  }
  if (code === "PGRST116" && messages.notFound) {
    return new Error(messages.notFound);
  }
  return new Error(messages.fallback);
}

/**
 * Extrai mensagem amigável de erros de validação (Zod), rede ou exceções em geral.
 */
export function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? fallback;
  }
  if (error instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(error.message)) {
    return "Sem conexão com o servidor. Verifique sua internet e tente novamente.";
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string" &&
    (error as { message: string }).message.trim().length > 0
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

/**
 * Lê de forma segura a resposta de erro de endpoints HTTP (`/api/*`)
 * priorizando mensagem `error` do JSON e caindo em mensagens por status HTTP.
 */
export async function parseApiErrorResponse(response: Response, fallback: string): Promise<Error> {
  const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
  if (payload && typeof payload.error === "string" && payload.error.trim().length > 0) {
    return new Error(payload.error.trim());
  }
  return new Error(HTTP_STATUS_MESSAGES[response.status] ?? fallback);
}
