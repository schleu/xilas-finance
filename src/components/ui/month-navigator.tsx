import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatMonthYearPT, shiftMonth } from "@/lib/dates";
import { cn } from "@/lib/utils";

const MONTH_SHORT_LABELS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;

export interface MonthNavigatorProps {
  month: string;
  currentMonth: string;
  onChange: (month: string) => void;
  className?: string;
}

export function MonthNavigator({
  month,
  currentMonth,
  onChange,
  className,
}: MonthNavigatorProps) {
  const effectiveMonth = /^\d{4}-\d{2}$/.test(month) ? month : currentMonth;
  const isCurrentMonth = effectiveMonth === currentMonth;
  const monthLabel = formatMonthYearPT(effectiveMonth);
  const prevMonth = shiftMonth(effectiveMonth, -1);
  const nextMonth = shiftMonth(effectiveMonth, 1);
  const prevMonthLabel = formatMonthYearPT(prevMonth);
  const nextMonthLabel = formatMonthYearPT(nextMonth);
  const selectedYear = Number(effectiveMonth.slice(0, 4));
  const selectedMonthNum = Number(effectiveMonth.slice(5, 7));

  const [open, setOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(selectedYear);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  const handleToggleOpen = () => {
    setPickerYear(selectedYear);
    setOpen((prev) => !prev);
  };

  const handleSelectMonth = (monthIndex: number) => {
    const mm = String(monthIndex + 1).padStart(2, "0");
    onChange(`${pickerYear}-${mm}`);
    setOpen(false);
  };

  return (
    <nav
      ref={containerRef}
      aria-label="Navegação de mês"
      className={cn("relative flex flex-wrap items-center gap-2", className)}
    >
      {!isCurrentMonth && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            onChange(currentMonth);
            setOpen(false);
          }}
        >
          Mês atual
        </Button>
      )}

      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Mês anterior (${prevMonthLabel})`}
              title={prevMonthLabel}
              onClick={() => onChange(prevMonth)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{prevMonthLabel}</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <button
        type="button"
        aria-live="polite"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Selecionar mês: ${monthLabel}`}
        onClick={handleToggleOpen}
        className="inline-flex min-w-[11rem] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-center text-sm font-medium transition-colors hover:border-border hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Calendar className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        <span>{monthLabel}</span>
      </button>

      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Próximo mês (${nextMonthLabel})`}
              title={nextMonthLabel}
              onClick={() => onChange(nextMonth)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{nextMonthLabel}</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {open && (
        <div
          role="dialog"
          aria-label="Selecionador de mês"
          className="absolute right-0 top-full z-40 mt-2 w-64 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Ano anterior"
              onClick={() => setPickerYear((y) => y - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="text-sm font-semibold tabular-nums">{pickerYear}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Próximo ano"
              onClick={() => setPickerYear((y) => y + 1)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {MONTH_SHORT_LABELS.map((label, idx) => {
              const isSelected = pickerYear === selectedYear && idx + 1 === selectedMonthNum;
              return (
                <Button
                  key={label}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "ghost"}
                  onClick={() => handleSelectMonth(idx)}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
