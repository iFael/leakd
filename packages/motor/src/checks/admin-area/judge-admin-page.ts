import type { BrowserPage } from "../../browser/browser-client";

/** Respostas que dizem "aqui não": pede login, nega acesso ou não existe. */
const CLOSED_STATUSES: ReadonlySet<number> = new Set([401, 403, 404, 405, 410]);

/** Palavras de tela de entrar ou de acesso negado. */
const LOGIN_WORDS =
  /\b(?:entrar|fazer login|login|log in|sign in|sign-in|senha|password|acesso (?:restrito|negado)|n[aã]o autorizado|unauthori[sz]ed|forbidden|permiss[aã]o negada)\b/i;

/** Menos texto do que isso é tela em branco ou carregando: não dá para dizer que abriu. */
const MINIMUM_TEXT = 40;

/** Como o app responde a páginas que não são a de administração. */
export interface PageReferences {
  readonly missingPageText: string;
  readonly homeText: string;
}

/**
 * A página parece aberta: ficou no mesmo endereço, sem pedir login e com conteúdo.
 * Ainda falta comparar com as páginas de referência ({@link isDifferentFromReferences}).
 */
export function looksOpen(page: BrowserPage, route: string): boolean {
  if (page.status >= 400 || CLOSED_STATUSES.has(page.status)) return false;
  if (!new URL(page.url).pathname.toLowerCase().startsWith(route.toLowerCase())) return false;
  if (page.hasPasswordField || LOGIN_WORDS.test(page.text)) return false;
  return normalize(page.text).length >= MINIMUM_TEXT;
}

/**
 * Mostrou algo diferente da página inicial e da página que não existe (apps de uma
 * página só costumam mostrar a mesma tela para qualquer endereço).
 */
export function isDifferentFromReferences(page: BrowserPage, references: PageReferences): boolean {
  const text = normalize(page.text);
  return text !== normalize(references.missingPageText) && text !== normalize(references.homeText);
}

function normalize(text: string): string {
  return text.replaceAll(/\s+/g, " ").trim();
}
