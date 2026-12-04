#!/usr/bin/env node
/**
 * Script idempotente para criar/atualizar o usuário demonstração "Seu Zé"
 * e popular dados fictícios dos últimos 3 meses (Spec 026 / T-02).
 *
 * Requer variáveis de ambiente de servidor:
 *   FINANCE_SUPABASE_URL
 *   FINANCE_SUPABASE_SERVICE_ROLE_KEY
 *   FINANCE_DEMO_USER_EMAIL (opcional, padrão: seuze@demo.xilas.local)
 *   FINANCE_DEMO_USER_PASSWORD (obrigatório ao criar o usuário demo)
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.FINANCE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.FINANCE_SUPABASE_SERVICE_ROLE_KEY;
const DEMO_EMAIL = (process.env.FINANCE_DEMO_USER_EMAIL || "seuze@demo.xilas.local").toLowerCase();
const DEMO_PASSWORD = process.env.FINANCE_DEMO_USER_PASSWORD;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Defina FINANCE_SUPABASE_URL e FINANCE_SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function formatMonth(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function getLastThreeMonths() {
  const now = new Date();
  return [2, 1, 0].map((offset) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 15));
    return formatMonth(d);
  });
}

async function ensureDemoUser() {
  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listError) throw listError;

  const existing = listData.users.find((u) => (u.email || "").toLowerCase() === DEMO_EMAIL);
  if (existing) {
    await supabase.auth.admin.updateUserById(existing.id, {
      user_metadata: { ...existing.user_metadata, display_name: "Seu Zé" },
      ...(DEMO_PASSWORD ? { password: DEMO_PASSWORD } : {}),
    });
    await supabase.from("profiles").upsert({ id: existing.id, display_name: "Seu Zé" });
    return existing.id;
  }

  if (!DEMO_PASSWORD) {
    throw new Error("Defina FINANCE_DEMO_USER_PASSWORD para criar o usuário Seu Zé pela primeira vez.");
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { display_name: "Seu Zé" },
  });
  if (createError || !created.user) throw createError || new Error("Falha ao criar usuário demo.");
  return created.user.id;
}

async function main() {
  const userId = await ensureDemoUser();
  const months = getLastThreeMonths();

  const { data: categories, error: catErr } = await supabase
    .from("categories")
    .select("id, name")
    .eq("user_id", userId);
  if (catErr) throw catErr;

  const { data: incomeTypes, error: itErr } = await supabase
    .from("income_types")
    .select("id, name")
    .eq("user_id", userId);
  if (itErr) throw itErr;

  const catByName = (name) =>
    categories.find((c) => c.name.toLowerCase() === name.toLowerCase())?.id ?? categories[0]?.id;
  const typeByName = (name) =>
    incomeTypes.find((t) => t.name.toLowerCase() === name.toLowerCase())?.id ?? incomeTypes[0]?.id;

  // Limpa lançamentos anteriores do Seu Zé para manter o seed idempotente
  await supabase.from("bills").delete().eq("user_id", userId);
  await supabase.from("incomes").delete().eq("user_id", userId);

  const fixaId = catByName("Fixa");
  const variavelId = catByName("Variável");
  const cartaoId = catByName("Cartão de Crédito");
  const mercadoId = catByName("Supermercado");

  const salarioId = typeByName("Salário");
  const freelaId = typeByName("Freela");
  const outrosId = typeByName("Outros");

  const bills = [];
  const incomes = [];

  months.forEach((ym, idx) => {
    const isCurrent = idx === months.length - 1;
    const refMonth = `${ym}-01`;

    // Rendas fictícias dos últimos 3 meses (em centavos inteiros)
    incomes.push(
      {
        user_id: userId,
        description: `Aposentadoria / Salário (${ym})`,
        amount_cents: 480000,
        received_date: `${ym}-05`,
        nature: "fixed",
        income_type_id: salarioId,
      },
      {
        user_id: userId,
        description: `Bico de Marcenaria (${ym})`,
        amount_cents: 95000 + idx * 15000,
        received_date: `${ym}-18`,
        nature: "variable",
        income_type_id: freelaId,
      },
      {
        user_id: userId,
        description: `Aluguel da Garagem (${ym})`,
        amount_cents: 45000,
        received_date: `${ym}-10`,
        nature: "fixed",
        income_type_id: outrosId,
      },
    );

    // Despesas fictícias dos últimos 3 meses (em centavos inteiros)
    bills.push(
      {
        user_id: userId,
        description: "Aluguel da Casa",
        company: "Imobiliária Central",
        category_id: fixaId,
        amount_cents: 165000,
        payment_type: "pix",
        due_date: `${ym}-08`,
        reference_month: refMonth,
        status: "paid",
        paid_at: `${ym}-07`,
      },
      {
        user_id: userId,
        description: "Luz",
        company: "Enel",
        category_id: fixaId,
        amount_cents: 21540 + idx * 1850,
        payment_type: "pix",
        due_date: `${ym}-12`,
        reference_month: refMonth,
        status: isCurrent ? "pending" : "paid",
        paid_at: isCurrent ? null : `${ym}-11`,
      },
      {
        user_id: userId,
        description: "Água",
        company: "Cagece",
        category_id: fixaId,
        amount_cents: 8420 + idx * 450,
        payment_type: "pix",
        due_date: `${ym}-02`,
        reference_month: refMonth,
        status: isCurrent ? "pending" : "paid",
        paid_at: isCurrent ? null : `${ym}-02`,
      },
      {
        user_id: userId,
        description: "Compras do Mês",
        company: "Assaí",
        category_id: mercadoId,
        amount_cents: 78590 + idx * 3200,
        payment_type: "food_voucher",
        due_date: `${ym}-15`,
        reference_month: refMonth,
        status: "paid",
        paid_at: `${ym}-15`,
      },
      {
        user_id: userId,
        description: "Fatura Cartão de Crédito",
        company: "Nubank",
        category_id: cartaoId,
        amount_cents: 64230 + idx * 4100,
        payment_type: "credit",
        due_date: `${ym}-20`,
        reference_month: refMonth,
        status: isCurrent ? "pending" : "paid",
        paid_at: isCurrent ? null : `${ym}-19`,
      },
      {
        user_id: userId,
        description: "Farmácia e Padaria",
        company: "Comércio Local",
        category_id: variavelId,
        amount_cents: 19850,
        payment_type: "pix",
        due_date: `${ym}-22`,
        reference_month: refMonth,
        status: isCurrent ? "pending" : "paid",
        paid_at: isCurrent ? null : `${ym}-22`,
      },
    );
  });

  const { error: billsErr } = await supabase.from("bills").insert(bills);
  if (billsErr) throw billsErr;

  const { error: incomesErr } = await supabase.from("incomes").insert(incomes);
  if (incomesErr) throw incomesErr;

  console.log(
    `✔ Usuário "Seu Zé" (${DEMO_EMAIL}) populado com ${bills.length} despesas e ${incomes.length} rendas nos meses: ${months.join(", ")}.`,
  );
}

main().catch((err) => {
  console.error("Erro no seed do Seu Zé:", err);
  process.exit(1);
});
