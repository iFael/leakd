import type { CSSProperties, ReactElement } from "react";

import styles from "./logo.module.css";

/** Facetas do Cadeado Cristal, a logo oficial. São cores fixas da marca, iguais em todos os temas. */
const CRYSTAL_FACETS = [
  { points: "0,-118 38,-50 0,-22", fill: "#9AF7FF" },
  { points: "0,-118 -38,-50 0,-22", fill: "#2EE6FF" },
  { points: "-38,-50 0,-22 -66,28", fill: "#18C4F5" },
  { points: "38,-50 0,-22 66,28", fill: "#9AF7FF" },
  { points: "0,-22 -66,28 0,62", fill: "#0EA5E9" },
  { points: "0,-22 66,28 0,62", fill: "#18C4F5" },
  { points: "-66,28 0,62 -40,82", fill: "#0B7FE0" },
  { points: "66,28 0,62 40,82", fill: "#0EA5E9" },
  { points: "-40,82 0,62 0,98", fill: "#0A58C8" },
  { points: "40,82 0,62 0,98", fill: "#0B7FE0" },
] as const;

// O fundo da tela "recorta" a fechadura e as bordas das facetas.
const CUTOUT_STYLE: CSSProperties = { fill: "var(--color-bg-000)" };
const EDGE_STYLE: CSSProperties = { stroke: "var(--color-bg-000)" };

export interface LogoProps {
  /** Mostra o nome "leakd" ao lado do cadeado. */
  readonly hasWordmark?: boolean;
}

export function Logo({ hasWordmark = true }: LogoProps): ReactElement {
  return (
    <span className={styles.logo}>
      <svg className={styles.mark} viewBox="0 0 160 250" aria-hidden="true" focusable="false">
        <g transform="translate(80,135)">
          <path d="M-31,-20 v-72 a31,31 0 0 1 62,0 v72" className={styles.shackle} />
          <g strokeWidth="3" strokeLinejoin="round" style={EDGE_STYLE}>
            {CRYSTAL_FACETS.map((facet) => (
              <polygon key={facet.points} points={facet.points} fill={facet.fill} />
            ))}
          </g>
          <circle cx="0" cy="22" r="13" style={CUTOUT_STYLE} />
          <path d="M-7,30 L7,30 L10,62 L-10,62Z" style={CUTOUT_STYLE} />
        </g>
      </svg>
      {hasWordmark ? (
        <span className={styles.wordmark}>leakd</span>
      ) : (
        <span className={styles.hiddenName}>Leakd</span>
      )}
    </span>
  );
}
