import { z } from "zod";
import { PAYMENT_TYPES, type PaymentType } from "./billSchema";

export const BILL_PRESET_ICONS = [
  "droplets",
  "zap",
  "flame",
  "credit-card",
  "home",
  "wifi",
  "shopping-cart",
  "car",
  "heart",
  "tag",
] as const;

export type BillPresetIconName = (typeof BILL_PRESET_ICONS)[number];

export const BILL_PRESET_ICON_LABELS: Record<BillPresetIconName, string> = {
  droplets: "Água",
  zap: "Energia",
  flame: "Gás",
  "credit-card": "Cartão",
  home: "Casa",
  wifi: "Internet",
  "shopping-cart": "Mercado",
  car: "Transporte",
  heart: "Saúde",
  tag: "Geral",
};

const optionalTrimmedString = z
  .string()
  .nullable()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim() ?? "";
    return trimmed.length > 0 ? trimmed : null;
  });

export const billPresetSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Informe o nome do modelo.")
    .max(80, "Máximo de 80 caracteres."),
  icon: z.enum(BILL_PRESET_ICONS).default("tag"),
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição padrão.")
    .max(120, "Máximo de 120 caracteres."),
  company: optionalTrimmedString,
  category_id: z
    .union([z.string().uuid("Selecione uma categoria válida."), z.literal(""), z.null()])
    .optional()
    .transform((value) => (value ? value : null)),
  payment_type: z.enum(PAYMENT_TYPES, { message: "Selecione o tipo de pagamento." }),
});

export type BillPresetFormInput = z.input<typeof billPresetSchema>;
export type BillPresetInput = z.output<typeof billPresetSchema>;

export interface BillPresetItem {
  id: string;
  label: string;
  icon: BillPresetIconName;
  description: string;
  company: string | null;
  category_id: string | null;
  payment_type: PaymentType;
  defaultCategoryName?: string;
}

export const DEFAULT_BILL_PRESETS: ReadonlyArray<BillPresetItem> = [
  {
    id: "agua-cagece",
    label: "Água · Cagece",
    icon: "droplets",
    description: "Água",
    company: "Cagece",
    category_id: null,
    payment_type: "pix",
    defaultCategoryName: "Fixa",
  },
  {
    id: "luz-enel",
    label: "Luz · Enel",
    icon: "zap",
    description: "Luz",
    company: "Enel",
    category_id: null,
    payment_type: "pix",
    defaultCategoryName: "Fixa",
  },
  {
    id: "gas-ultragaz",
    label: "Gás · Ultragaz",
    icon: "flame",
    description: "Gás",
    company: "Ultragaz",
    category_id: null,
    payment_type: "pix",
    defaultCategoryName: "Fixa",
  },
  {
    id: "fatura-nubank",
    label: "Fatura Cartão de Crédito · Nubank",
    icon: "credit-card",
    description: "Fatura Cartão de Crédito",
    company: "Nubank",
    category_id: null,
    payment_type: "credit",
    defaultCategoryName: "Cartão de Crédito",
  },
];
