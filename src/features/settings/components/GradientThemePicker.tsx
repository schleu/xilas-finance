import { Check } from "lucide-react";
import { GRADIENT_THEMES } from "@/app/gradientThemes";
import { useTheme } from "@/app/themeContext";

export function GradientThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">Temas de gradiente</p>
        <p className="text-xs text-muted-foreground">
          Escolha uma das 20 paletas da coleção Folder Papers.
        </p>
      </div>

      <div
        role="group"
        aria-label="Temas de gradiente"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5"
      >
        {GRADIENT_THEMES.map((item) => {
          const active = theme === item.id;
          const gradientCss = `linear-gradient(135deg, ${item.stops[0]} 0%, ${item.stops[1]} 33%, ${item.stops[2]} 67%, ${item.stops[3]} 100%)`;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Tema ${item.name}`}
              aria-pressed={active}
              onClick={() => setTheme(item.id)}
              className={[
                "group relative flex flex-col gap-2 rounded-lg border p-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary bg-muted/60 ring-2 ring-primary/40"
                  : "border-border bg-card hover:border-primary/60",
              ].join(" ")}
            >
              <div
                className="h-10 w-full rounded-md border border-black/10"
                style={{ background: gradientCss }}
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-xs font-semibold text-foreground">{item.name}</span>
                {active && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                )}
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                {item.stops.map((hex) => (
                  <span
                    key={hex}
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
