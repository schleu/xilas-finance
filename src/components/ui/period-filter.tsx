import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DEFAULT_HOME_PERIOD_FILTERS } from "@/features/settings/api/homePeriodFiltersApi";

export type PeriodFilterValue =
  | { type: "preset"; monthsCount: number }
  | { type: "range"; startDate: string; endDate: string };

export interface PeriodFilterOption {
  id: string;
  label: string;
  months_count: number;
}

export interface PeriodFilterProps {
  mode?: "default" | "shortcut";
  value: PeriodFilterValue;
  onChange: (next: PeriodFilterValue) => void;
  options?: ReadonlyArray<PeriodFilterOption>;
  ariaLabel?: string;
}

export function formatMonthsTooltip(monthsCount: number): string {
  return monthsCount === 1 ? "(1 mês)" : `(${monthsCount} meses)`;
}

export function PeriodFilter({
  mode = "default",
  value,
  onChange,
  options,
  ariaLabel = "Filtro de período",
}: PeriodFilterProps) {
  const resolvedOptions = options && options.length > 0 ? options : DEFAULT_HOME_PERIOD_FILTERS;
  const [startDate, setStartDate] = useState(value.type === "range" ? value.startDate : "");
  const [endDate, setEndDate] = useState(value.type === "range" ? value.endDate : "");
  const [rangeError, setRangeError] = useState<string | null>(null);

  const handleRangeChange = (nextStart: string, nextEnd: string) => {
    setStartDate(nextStart);
    setEndDate(nextEnd);
    setRangeError(null);
    if (!nextStart || !nextEnd) return;
    if (nextStart > nextEnd) {
      setRangeError("A data inicial deve ser menor ou igual à data final.");
      return;
    }
    onChange({ type: "range", startDate: nextStart, endDate: nextEnd });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <TooltipProvider delayDuration={150}>
          <div
            role="group"
            aria-label={ariaLabel}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border bg-card p-1"
          >
            {resolvedOptions.map((option) => {
              const isSelected =
                value.type === "preset" && value.monthsCount === option.months_count;
              const tooltipText = formatMonthsTooltip(option.months_count);

              return (
                <Tooltip key={option.id}>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? "default" : "ghost"}
                      aria-pressed={isSelected}
                      aria-label={`${option.label} ${tooltipText}`}
                      title={tooltipText}
                      onClick={() => {
                        setRangeError(null);
                        onChange({ type: "preset", monthsCount: option.months_count });
                      }}
                    >
                      {isSelected ? option.label : String(option.months_count)}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{tooltipText}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>

        {mode === "default" && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card px-2.5 py-1">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="period-start-date" className="text-xs text-muted-foreground">
                Início
              </Label>
              <Input
                id="period-start-date"
                aria-label="Data início"
                type="date"
                value={startDate}
                onChange={(e) => handleRangeChange(e.target.value, endDate)}
                className="h-8 w-auto text-xs"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Label htmlFor="period-end-date" className="text-xs text-muted-foreground">
                Fim
              </Label>
              <Input
                id="period-end-date"
                aria-label="Data fim"
                type="date"
                value={endDate}
                onChange={(e) => handleRangeChange(startDate, e.target.value)}
                className="h-8 w-auto text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {rangeError && (
        <p role="alert" className="text-xs text-destructive">
          {rangeError}
        </p>
      )}
    </div>
  );
}
