import { FOCUS_RING, cn } from "@leakd/interface";
import type { ReactElement } from "react";

interface SegmentedControlOption<OptionId extends string> {
  readonly id: OptionId;
  readonly label: string;
}

interface SegmentedControlProps<OptionId extends string> {
  /** Nome do grupo para leitores de tela, por exemplo "Jeitos de provar". */
  readonly label: string;
  readonly options: readonly SegmentedControlOption<OptionId>[];
  readonly selectedId: OptionId | undefined;
  readonly onSelect: (id: OptionId) => void;
  readonly className?: string;
}

const SEGMENT_CLASSES = cn(
  "cursor-pointer rounded-sm px-3 py-2 text-small font-semibold text-muted-foreground",
  "aria-pressed:bg-surface-raised aria-pressed:text-foreground",
  FOCUS_RING,
);

/** Botões lado a lado em que só um fica marcado, para trocar o que aparece abaixo. */
export function SegmentedControl<OptionId extends string>({
  label,
  options,
  selectedId,
  onSelect,
  className,
}: SegmentedControlProps<OptionId>): ReactElement {
  return (
    <div
      className={cn("flex gap-1 self-start rounded-md border border-border p-1", className)}
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={SEGMENT_CLASSES}
          aria-pressed={option.id === selectedId}
          onClick={() => {
            onSelect(option.id);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
