import {
  Car,
  CreditCard,
  Droplets,
  Flame,
  Heart,
  Home,
  ShoppingCart,
  Tag,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { BillPresetIconName } from "@/features/bills/schemas/billPresetSchema";

export const PRESET_ICON_MAP: Record<BillPresetIconName, LucideIcon> = {
  droplets: Droplets,
  zap: Zap,
  flame: Flame,
  "credit-card": CreditCard,
  home: Home,
  wifi: Wifi,
  "shopping-cart": ShoppingCart,
  car: Car,
  heart: Heart,
  tag: Tag,
};

export function renderPresetIcon(icon: BillPresetIconName, className = "h-4 w-4") {
  const Icon = PRESET_ICON_MAP[icon] ?? Tag;
  return <Icon className={className} aria-hidden="true" />;
}
