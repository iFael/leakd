import type { ReactElement } from "react";

import { CHECK_PATHS } from "./check-paths";
import type { CheckPathId } from "./check-paths";
import styles from "./home-screen.module.css";

interface PathPickerProps {
  readonly selectedPath: CheckPathId;
  readonly onSelect: (path: CheckPathId) => void;
}

/** Os três caminhos como opções de escolha única. */
export function PathPicker({ selectedPath, onSelect }: PathPickerProps): ReactElement {
  return (
    <fieldset className={styles.paths}>
      <legend className={styles.visuallyHidden}>Como você quer verificar?</legend>
      {CHECK_PATHS.map((path, index) => (
        <label key={path.id} className={styles.path}>
          <input
            type="radio"
            name="check-path"
            className={styles.pathRadio}
            value={path.id}
            checked={path.id === selectedPath}
            onChange={() => {
              onSelect(path.id);
            }}
          />
          <span className={styles.pathNumber}>{String(index + 1).padStart(2, "0")}</span>
          <span className={styles.pathTitle}>{path.title}</span>
          <span className={styles.pathDescription}>{path.description}</span>
        </label>
      ))}
    </fieldset>
  );
}
