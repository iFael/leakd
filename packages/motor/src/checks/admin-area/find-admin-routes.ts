import type { CodeFile } from "../../inside/inside-sources";

/** Quantas rotas de administração são abertas, no máximo, para não pesar no app. */
export const MAXIMUM_ADMIN_ROUTES = 5;

/** Um pedaço do endereço que indica área de administração. */
const ADMIN_SEGMENT = /^(?:admin|administra\w*|back-?office|super-?admin|staff)(?:[-_][\w-]*)?$/i;

/** Só caracteres que um endereço fixo de rota usa: nada de parâmetros nem curingas. */
const SAFE_SEGMENT = /^[\w.~-]+$/;

const CODE_FILE = /\.(?:[cm]?[jt]sx?|vue|svelte)$/i;

/** Rotas escritas no código: React Router, Vue Router, Express e parecidos. */
const ROUTE_IN_CODE = [
  /\bpath\s*[:=]\s*["'`](\/[^"'`\s]{1,200})["'`]/g,
  /\.(?:get|use|all|route)\(\s*["'`](\/[^"'`\s]{1,200})["'`]/g,
  /<Route\b[^>]*\bpath=["'](\/[^"'\s]{1,200})["']/g,
];

/** Rotas que vêm do nome das pastas: Next.js (app e pages) e SvelteKit. */
const ROUTE_FROM_FOLDERS = [
  /(?:^|\/)(?:src\/)?app\/(.+)\/page\.[jt]sx?$/,
  /(?:^|\/)(?:src\/)?pages\/(.+?)(?:\/index)?\.[jt]sx?$/,
  /(?:^|\/)src\/routes\/(.+)\/\+page(?:\.server)?\.(?:svelte|[jt]s)$/,
];

/**
 * As rotas de administração que o código do app declara, até a parte que diz "admin".
 * Partes com parâmetro (como [id] ou :id) cortam a rota ali.
 */
export function findAdminRoutes(files: readonly CodeFile[]): readonly string[] {
  const routes = new Set<string>();
  for (const file of files) {
    for (const route of routesOf(file)) {
      const admin = adminPrefix(route);
      if (admin !== undefined) routes.add(admin);
    }
  }
  return [...routes]
    .sort((first, second) => first.length - second.length || first.localeCompare(second))
    .slice(0, MAXIMUM_ADMIN_ROUTES);
}

function routesOf(file: CodeFile): readonly string[] {
  const fromFolders = ROUTE_FROM_FOLDERS.map((pattern) => pattern.exec(file.path)?.[1])
    .filter((found): found is string => found !== undefined && !found.startsWith("api/"))
    .map((found) => `/${found}`);
  const { text } = file;
  if (text === null || !CODE_FILE.test(file.path)) return fromFolders;
  const inCode = ROUTE_IN_CODE.flatMap((pattern) =>
    [...text.matchAll(pattern)].map((match) => match[1] ?? ""),
  );
  return [...fromFolders, ...inCode];
}

/** A rota até a parte de administração, ou nada quando ela não é de administração. */
function adminPrefix(route: string): string | undefined {
  const kept: string[] = [];
  for (const segment of route.split("/").filter((part) => part !== "")) {
    // Grupos e áreas paralelas do Next.js não aparecem no endereço.
    if (/^\(.*\)$/.test(segment) || segment.startsWith("@")) continue;
    if (!SAFE_SEGMENT.test(segment)) return undefined;
    kept.push(segment);
    if (ADMIN_SEGMENT.test(segment)) return `/${kept.join("/")}`;
  }
  return undefined;
}
