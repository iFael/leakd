import { cn } from "@leakd/interface";
import type { ReactElement } from "react";

import { CHECK_PATHS } from "./check-paths";
import type { CheckPathId } from "./check-paths";

const PATH_CLASSES = cn(
  "relative flex cursor-pointer flex-col gap-2 rounded-lg border border-border p-4",
  "has-checked:border-foreground has-checked:bg-surface",
  "has-focus-visible:ring-3 has-focus-visible:ring-ring",
);

interface PathPickerProps {
  readonly selectedPath: CheckPathId;
  readonly onSelect: (path: CheckPathId) => void;
}

/** Os três caminhos como opções de escolha única. */
export function PathPicker({ selectedPath, onSelect }: PathPickerProps): ReactElement {
  return (
    <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <legend className="sr-only">Como você quer verificar?</legend>
      {CHECK_PATHS.map((path, index) => (
        <label key={path.id} className={PATH_CLASSES}>
          <input
            type="radio"
            name="check-path"
            className="absolute top-4 right-4 accent-primary"
            value={path.id}
            checked={path.id === selectedPath}
            onChange={() => {
              onSelect(path.id);
            }}
          />
          <span className="font-mono text-small text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-body-lg font-bold">{path.title}</span>
          <span className="text-small text-muted-foreground">{path.description}</span>
        </label>
      ))}
    </fieldset>
  );
}
