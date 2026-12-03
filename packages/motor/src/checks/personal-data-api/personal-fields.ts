/** Tipos de dado pessoal reconhecidos pelo valor, nunca só pelo nome do campo. */
const PERSONAL_VALUES = [
  { label: "email", pattern: /^[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,4}$/ },
  { label: "cpf", pattern: /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/ },
  { label: "telefone", pattern: /^\+?[\d\s()-]{10,20}$/ },
] as const;

const PERSONAL_FIELD = /e-?mail|cpf|phone|telefone|celular|whats/i;

// Par "campo": "valor" do JSON. Lido no texto, e não com JSON.parse, porque só
// o começo da resposta é baixado e pode vir cortado no meio.
const JSON_TEXT_FIELD = /"([\w-]{1,40})"\s{0,4}:\s{0,4}"([^"\\]{1,120})"/g;
const MAX_FIELDS = 2_000;

/**
 * Os tipos de dado pessoal de mais de uma pessoa na resposta (ex.: "email",
 * "cpf"). Um único valor pode ser o contato da própria empresa, então não conta.
 * Os valores só são contados aqui e nunca saem desta função.
 */
export function findPersonalFields(body: string): readonly string[] {
  const found = new Map<string, Set<string>>();
  let read = 0;
  for (const [, key, value] of body.matchAll(JSON_TEXT_FIELD)) {
    if (++read > MAX_FIELDS) break;
    if (key !== undefined && value !== undefined && PERSONAL_FIELD.test(key)) record(value, found);
  }
  return [...found].filter(([, values]) => values.size > 1).map(([label]) => label);
}

function record(value: string, found: Map<string, Set<string>>): void {
  const kind = PERSONAL_VALUES.find((entry) => entry.pattern.test(value.trim()));
  if (kind === undefined) return;
  const values = found.get(kind.label) ?? new Set<string>();
  values.add(value);
  found.set(kind.label, values);
}
