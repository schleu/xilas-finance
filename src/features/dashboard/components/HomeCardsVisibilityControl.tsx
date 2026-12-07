import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  useHiddenHomeCards,
  useSaveHiddenHomeCards,
} from "@/features/dashboard/hooks/useHomeCardPreferences";
import {
  HOME_CARD_IDS,
  HOME_CARD_LABELS,
  type HomeCardId,
} from "@/features/dashboard/schemas/homeCardsSchema";

export function HomeCardsVisibilityControl() {
  const { data: hiddenCards = [] } = useHiddenHomeCards();
  const saveMutation = useSaveHiddenHomeCards();
  const [error, setError] = useState<string | null>(null);

  const toggleCard = async (cardId: HomeCardId) => {
    setError(null);
    const isHidden = hiddenCards.includes(cardId);
    const next = isHidden
      ? hiddenCards.filter((id) => id !== cardId)
      : [...hiddenCards, cardId];
    try {
      await saveMutation.mutateAsync(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível atualizar os cards.");
    }
  };

  const showAll = async () => {
    setError(null);
    try {
      await saveMutation.mutateAsync([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível reexibir os cards.");
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <ul className="divide-y rounded-md border" aria-label="Visibilidade dos cards da Home">
        {HOME_CARD_IDS.map((cardId) => {
          const isVisible = !hiddenCards.includes(cardId);
          return (
            <li
              key={cardId}
              className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
            >
              <label
                htmlFor={`home-card-toggle-${cardId}`}
                className="flex flex-1 cursor-pointer items-center gap-2.5"
              >
                <input
                  id={`home-card-toggle-${cardId}`}
                  type="checkbox"
                  checked={isVisible}
                  disabled={saveMutation.isPending}
                  onChange={() => void toggleCard(cardId)}
                />
                <span className={isVisible ? "font-medium" : "text-muted-foreground line-through"}>
                  {HOME_CARD_LABELS[cardId]}
                </span>
              </label>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                {isVisible ? (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Visível
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Oculto
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {hiddenCards.length > 0 && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saveMutation.isPending}
            onClick={() => void showAll()}
          >
            Mostrar todos os cards
          </Button>
        </div>
      )}
    </div>
  );
}
