import type { WebClient } from "@leakd/motor";
import type { HTTPRequest } from "puppeteer-core";

/** O navegador só lê: pedidos que enviam ou mudam algo nunca saem. */
const READ_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/** Imagens, vídeos e fontes não mudam o que a página mostra em texto: não são pedidos. */
const SKIPPED_RESOURCES: ReadonlySet<string> = new Set(["image", "media", "font"]);

/** O que aconteceu com o pedido da própria página, para explicar uma falha. */
export interface ProbeLog {
  documentFailure?: string;
}

/**
 * Responde cada pedido do navegador com o que a sonda trouxe. O navegador nunca se
 * conecta a nada sozinho: cada endereço passa pelas travas da sonda (só endereços
 * públicos, limite de pedidos, de tamanho e de tempo).
 */
export interface ProbeRoute {
  readonly web: WebClient;
  readonly signal: AbortSignal;
  readonly log: ProbeLog;
}

export function routeThroughProbe(route: ProbeRoute): (request: HTTPRequest) => Promise<void> {
  return async (request) => {
    try {
      await answer(request, route);
    } catch {
      // Pedido que já foi respondido ou página que já fechou: nada a fazer.
    }
  };
}

async function answer(request: HTTPRequest, { web, signal, log }: ProbeRoute): Promise<void> {
  const method = request.method();
  const url = request.url();
  if (!READ_METHODS.has(method) || SKIPPED_RESOURCES.has(request.resourceType())) {
    await request.abort("blockedbyclient");
    return;
  }
  if (!/^https?:/i.test(url)) {
    await request.abort("blockedbyclient");
    return;
  }
  const accept = request.headers().accept;
  const fetched = await web.fetch(
    { url, method: method as "GET", ...(accept === undefined ? {} : { headers: { accept } }) },
    signal,
  );
  const isNavigation = request.isNavigationRequest();
  if (!fetched.isSuccess) {
    if (isNavigation) log.documentFailure = fetched.reason;
    await request.abort("failed");
    return;
  }
  const response = fetched.value;
  // A sonda já seguiu os redirecionamentos; o navegador precisa saber o endereço final.
  if (isNavigation && response.url !== url) {
    await request.respond({ status: 302, headers: { location: response.url } });
    return;
  }
  await request.respond({
    status: response.status,
    contentType: response.headers["content-type"] ?? "text/plain",
    body: response.body,
  });
}
