import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Tamanhos de texto do guia (tokens.css). Sem esta lista, o tailwind-merge confundiria text-h1 com uma cor. */
const TEXT_SIZES = [
  "display",
  "score",
  "h1",
  "h2",
  "h3",
  "body-lg",
  "body",
  "small",
  "label",
  "code",
];

const mergeClasses = extendTailwindMerge({
  extend: { theme: { text: TEXT_SIZES } },
});

/**
 * Junta classes do Tailwind. Quando duas classes brigam (p-2 e p-4), vale a última.
 * É a função padrão dos componentes do shadcn/ui.
 */
export function cn(...inputs: ClassValue[]): string {
  return mergeClasses(clsx(inputs));
}
