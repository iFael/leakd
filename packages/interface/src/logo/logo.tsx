import type { ReactElement } from "react";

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

export interface LogoProps {
  /** Mostra o nome "leakd" ao lado do cadeado. */
  readonly hasWordmark?: boolean;
}

export function Logo({ hasWordmark = true }: LogoProps): ReactElement {
  return (
    <span className="inline-flex items-center gap-3 text-foreground">
      <svg
        className="h-11 w-7 flex-none"
        viewBox="0 0 160 250"
        aria-hidden="true"
        focusable="false"
      >
        <g transform="translate(80,135)">
          <path
            d="M-31,-20 v-72 a31,31 0 0 1 62,0 v72"
            className="fill-none stroke-current stroke-[18]"
          />
          {/* A cor do fundo da tela "recorta" as bordas das facetas e a fechadura. */}
          <g strokeWidth="3" strokeLinejoin="round" className="stroke-background">
            {CRYSTAL_FACETS.map((facet) => (
              <polygon key={facet.points} points={facet.points} fill={facet.fill} />
            ))}
          </g>
          <circle cx="0" cy="22" r="13" className="fill-background" />
          <path d="M-7,30 L7,30 L10,62 L-10,62Z" className="fill-background" />
        </g>
      </svg>
      {hasWordmark ? (
        <span className="text-h1 leading-none font-extrabold tracking-[-0.045em]">leakd</span>
      ) : (
        <span className="sr-only">Leakd</span>
      )}
    </span>
  );
}
