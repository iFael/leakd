/** O tipo de página que não devia estar aberta no app publicado. */
export type DevelopmentPageKind = "api-docs" | "graphql-schema" | "test-page";

/** Um endereço procurado e o que confirma que a página é mesmo o que parece. */
export interface DevelopmentPage {
  readonly path: string;
  readonly kind: DevelopmentPageKind;
  /** Tamanhos limitados: o texto vem do app analisado. */
  readonly confirmation: RegExp;
}

const API_DOCS = /"(?:openapi|swagger)"\s{0,8}:\s{0,8}"\d|swagger-ui|SwaggerUIBundle|<redoc\b/i;
const GRAPHQL_SCHEMA = /"__schema"\s{0,8}:\s{0,8}\{/;
const PHP_INFO = /<title>\s{0,8}phpinfo\(\)\s{0,8}<\/title>|>PHP Version\s{0,8}\d/i;

/** Uma pergunta só de leitura: o nome do tipo principal. Responder já mostra que a estrutura está aberta. */
const GRAPHQL_QUESTION = `?query=${encodeURIComponent("{__schema{queryType{name}}}")}`;

/** Os endereços procurados. Endereço novo entra aqui, sem mexer na verificação. */
export const DEVELOPMENT_PAGE_CATALOG: readonly DevelopmentPage[] = [
  { path: "/swagger-ui.html", kind: "api-docs", confirmation: API_DOCS },
  { path: "/swagger-ui/index.html", kind: "api-docs", confirmation: API_DOCS },
  { path: "/api-docs", kind: "api-docs", confirmation: API_DOCS },
  { path: "/swagger.json", kind: "api-docs", confirmation: API_DOCS },
  { path: "/openapi.json", kind: "api-docs", confirmation: API_DOCS },
  { path: "/v3/api-docs", kind: "api-docs", confirmation: API_DOCS },
  { path: "/docs", kind: "api-docs", confirmation: API_DOCS },
  { path: "/api/docs", kind: "api-docs", confirmation: API_DOCS },
  { path: `/graphql${GRAPHQL_QUESTION}`, kind: "graphql-schema", confirmation: GRAPHQL_SCHEMA },
  { path: `/api/graphql${GRAPHQL_QUESTION}`, kind: "graphql-schema", confirmation: GRAPHQL_SCHEMA },
  { path: "/phpinfo.php", kind: "test-page", confirmation: PHP_INFO },
  { path: "/info.php", kind: "test-page", confirmation: PHP_INFO },
];

/** Pistas, na página inicial, de que o app foi publicado em modo de desenvolvimento. */
export const DEVELOPMENT_SERVER_SIGNS: readonly RegExp[] = [
  /\/@vite\/client/,
  /\/_next\/static\/development\//,
  /"buildId"\s{0,4}:\s{0,4}"development"/,
  /\/webpack-dev-server\.js|\/sockjs-node\b|\/__webpack_hmr\b/,
];

/** Um endereço que não existe, para ver se a página de erro mostra o modo de depuração. */
export const MISSING_PAGE_PATH = "/leakd-pagina-que-nao-existe";

/** Páginas de erro de frameworks com a depuração ligada, que mostram o funcionamento interno. */
export const DEBUG_PAGE_SIGNS: readonly RegExp[] = [
  /DEBUG\s{0,4}=\s{0,4}True/,
  /Rails\.root:/,
  /No route found for "(?:GET|HEAD)/,
  /Werkzeug Debugger|__debugger__/,
  /Whoops!? There was an error|ignition-/i,
];
