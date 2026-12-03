import type { IncomingMessage, RequestListener, Server, ServerResponse } from "node:http";
import { createServer } from "node:http";
import { createServer as createSecureServer } from "node:https";
import type { AddressInfo } from "node:net";

import { issueLabCertificate } from "./lab-certificate";
import type { LabPage, LabSite } from "./lab-site";

export interface RunningLabSite {
  /** O endereço do site, na própria máquina e numa porta sorteada. */
  readonly url: string;
  /** Os caminhos pedidos, na ordem em que chegaram. */
  readonly requestedPaths: readonly string[];
  /** Os certificados que o cliente do laboratório precisa aceitar para abrir o site. */
  readonly trustedCertificates: readonly string[];
  close(): Promise<void>;
}

const NOT_FOUND: LabPage = { status: 404, body: "Página não encontrada" };

/** Sobe o site de exemplo na própria máquina. Só serve leitura, como um app de verdade. */
export async function startLabSite(site: LabSite): Promise<RunningLabSite> {
  const requestedPaths: string[] = [];
  const listener: RequestListener = (request, response) => {
    const path = new URL(request.url ?? "/", "http://lab").pathname;
    requestedPaths.push(path);
    answer(response, request, site.pages[path] ?? NOT_FOUND);
  };
  const { server, trustedCertificates } = await createLabServer(site, listener);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const protocol = site.isSecure === true ? "https" : "http";
  return {
    url: `${protocol}://127.0.0.1:${String(port)}/`,
    requestedPaths,
    trustedCertificates,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => {
          resolve();
        });
      }),
  };
}

async function createLabServer(
  site: LabSite,
  listener: RequestListener,
): Promise<{ readonly server: Server; readonly trustedCertificates: readonly string[] }> {
  if (site.isSecure !== true) return { server: createServer(listener), trustedCertificates: [] };
  const { key, certificate } = await issueLabCertificate();
  return {
    server: createSecureServer({ key, cert: certificate }, listener),
    trustedCertificates: [certificate],
  };
}

function answer(response: ServerResponse, request: IncomingMessage, page: LabPage): void {
  for (const [name, value] of Object.entries(page.headers ?? {})) response.setHeader(name, value);
  if (page.cookies !== undefined) response.setHeader("Set-Cookie", [...page.cookies]);
  response.statusCode = page.status ?? 200;
  response.end(request.method === "HEAD" ? undefined : (page.body ?? ""));
}
