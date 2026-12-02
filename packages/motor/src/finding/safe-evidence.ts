declare const SAFE_EVIDENCE: unique symbol;

/**
 * Uma prova que pode ser guardada e mostrada sem risco. Só nasce pelas funções
 * deste arquivo, para nenhuma verificação guardar uma chave ou um dado pessoal
 * inteiro por engano.
 */
export type SafeEvidence = string & { readonly [SAFE_EVIDENCE]: true };

/** Quantos caracteres do começo de um segredo ficam visíveis. */
export const VISIBLE_SECRET_PREFIX_LENGTH = 4;

const HIDDEN_PART = "…";
const MAXIMUM_DESCRIPTION_LENGTH = 200;

/** Mostra só o começo de um segredo, o bastante para a pessoa reconhecer qual é. */
export function maskSecret(secret: string): SafeEvidence {
  const visiblePart = secret.slice(0, VISIBLE_SECRET_PREFIX_LENGTH);
  return `${visiblePart}${HIDDEN_PART}` as SafeEvidence;
}

/**
 * Uma descrição escrita pela própria verificação (ex.: "a tabela pode ser lida
 * sem login"), nunca um conteúdo vindo do app analisado.
 */
export function describeEvidence(description: string): SafeEvidence {
  return description.slice(0, MAXIMUM_DESCRIPTION_LENGTH) as SafeEvidence;
}
