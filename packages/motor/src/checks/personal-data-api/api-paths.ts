import { appTexts } from "../shared/read-json";

/** No máximo esta quantidade de endereços de API é testada por análise. */
export const MAX_API_PATHS = 8;

// Só caminhos fixos: nada com variável (`${id}`, `:id`) nem consulta (`?`).
const API_PATH = /["'`](\/api\/[\w\-/.]{1,80})["'`]/g;

/** Os endereços de API do próprio site que aparecem no código, sem repetição. */
export function findApiPaths(site: Parameters<typeof appTexts>[0]): readonly string[] {
  const paths = new Set<string>();
  for (const text of appTexts(site)) {
    for (const match of text.matchAll(API_PATH)) {
      const path = match[1];
      if (path !== undefined && !path.includes("..")) paths.add(path);
      if (paths.size >= MAX_API_PATHS) return [...paths];
    }
  }
  return [...paths];
}
