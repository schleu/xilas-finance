import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: number;
  decorative?: boolean;
}

/**
 * Logomarca vetorial do Xilas Finance (Spec 022 / US-1).
 * Usa tokens CSS do tema ativo para manter contraste em todos os temas.
 */
export function BrandLogo({ className, size = 28, decorative = false }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Logomarca Xilas Finance"}
      aria-hidden={decorative ? "true" : undefined}
      className={cn("shrink-0", className)}
    >
      <rect x="4" y="4" width="56" height="56" rx="16" fill="var(--primary)" />
      <path
        d="M19 19L45 45"
        stroke="var(--primary-foreground)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M19 45L45 19"
        stroke="var(--income-soft, var(--primary-foreground))"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M35 19H45V29"
        stroke="var(--primary-foreground)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
