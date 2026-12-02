import { afterEach, describe, expect, it } from "vitest";

import { createLabWebClient } from "../testing";
import { createWebClient } from "./create-web-client";
import { createGuardedLookup } from "./guarded-lookup";
import { isPublicAddress } from "../address/is-public-address";
import { DEFAULT_WEB_LIMITS } from "./settings";
import type { Handler, TestServer } from "./test-server.test-helper";
import { startTestServer } from "./test-server.test-helper";

const servers: TestServer[] = [];

async function serve(handler: Handler): Promise<TestServer> {
  const server = await startTestServer(handler);
  servers.push(server);
  return server;
}

function redirectTo(location: string, status = 302): Handler {
  return (_request, response) => {
    response.writeHead(status, { Location: location });
    response.end();
  };
}

function fetchWith(url: string, headers: Record<string, string> = {}) {
  return createLabWebClient().fetch({ url, headers }, new AbortController().signal);
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
});

describe("following redirects", () => {
  it("follows a redirect and lists where it passed", async () => {
    const final = await serve((_request, response) => response.end("chegou"));
    const start = await serve(redirectTo(`${final.url}/destino`));

    const result = await fetchWith(`${start.url}/`);

    expect(result).toMatchObject({
      isSuccess: true,
      value: { url: `${final.url}/destino`, body: "chegou", redirects: [`${start.url}/`] },
    });
  });

  it("follows a redirect written as a relative path", async () => {
    const server = await serve((request, response) => {
      if (request.url === "/novo") {
        response.end("novo");
        return;
      }
      redirectTo("/novo", 301)(request, response);
    });

    const result = await fetchWith(server.url);

    expect(result.isSuccess && result.value.body).toBe("novo");
  });

  it("stops a redirect loop", async () => {
    const server = await serve(redirectTo("/"));

    const result = await fetchWith(server.url);

    expect(result).toEqual({ isSuccess: false, reason: "too-many-redirects" });
    expect(server.requests).toHaveLength(DEFAULT_WEB_LIMITS.maximumRedirects + 1);
  });

  it("drops extra headers when a redirect leads to another site", async () => {
    const other = await serve((_request, response) => response.end());
    const start = await serve(redirectTo(other.url));

    await fetchWith(start.url, { apikey: "chave-publica-do-app" });

    expect(start.requests[0]?.headers.apikey).toBe("chave-publica-do-app");
    expect(other.requests[0]?.headers.apikey).toBeUndefined();
  });
});

describe("redirects to forbidden places", () => {
  it.each([
    ["http://169.254.169.254/latest/meta-data/", "blocked-address", "metadados da nuvem"],
    ["http://10.0.0.1/", "blocked-address", "rede privada"],
    ["http://[fd00::1]/", "blocked-address", "rede privada em IPv6"],
    ["http://localhost/", "invalid-address", "a própria máquina pelo nome"],
    ["file:///etc/passwd", "invalid-address", "arquivo da máquina"],
    ["http://ex ample.com/", "invalid-address", "endereço quebrado"],
  ])("blocks a redirect to %s", async (location, reason) => {
    const start = await serve(redirectTo(location));

    const result = await fetchWith(start.url);

    expect(result).toEqual({ isSuccess: false, reason });
  });
});

describe("the real client", () => {
  it("never visits the machine it runs on", async () => {
    const server = await serve((_request, response) => response.end());
    const port = new URL(server.url).port;
    const client = createWebClient({ ...DEFAULT_WEB_LIMITS });

    const byPort = await client.fetch({ url: server.url }, new AbortController().signal);
    const byAddress = await client.fetch(
      { url: "http://127.0.0.1/" },
      new AbortController().signal,
    );

    expect(byPort).toEqual({ isSuccess: false, reason: "invalid-address" });
    expect(byAddress).toEqual({ isSuccess: false, reason: "blocked-address" });
    expect(server.requests).toHaveLength(0);
    expect(port).not.toBe("");
  });

  it("refuses a name whose address is internal, before connecting", async () => {
    const lookup = createGuardedLookup(isPublicAddress);

    const error = await new Promise<NodeJS.ErrnoException | null>((resolve) => {
      lookup("127.0.0.1", {}, (lookupError) => {
        resolve(lookupError);
      });
    });

    expect(error?.code).toBe("LEAKD_BLOCKED_ADDRESS");
  });

  it("lets a public name through the guarded lookup", async () => {
    const lookup = createGuardedLookup(() => true);

    const address = await new Promise<string>((resolve) => {
      lookup("127.0.0.1", { all: true }, (_error, addresses) => {
        resolve(Array.isArray(addresses) ? (addresses[0]?.address ?? "") : addresses);
      });
    });

    expect(address).toBe("127.0.0.1");
  });
});

describe("internal addresses written in other ways", () => {
  it.each([
    ["http://2130706433/", "número inteiro"],
    ["http://0x7f.1/", "hexadecimal"],
    ["http://0177.0.0.1/", "octal"],
    ["http://127.1/", "abreviado"],
    ["http://0/", "zero"],
    ["http://[::ffff:127.0.0.1]/", "embrulhado em IPv6"],
    ["http://[0:0:0:0:0:ffff:a9fe:a9fe]/", "metadados da nuvem por extenso"],
  ])("blocks %s (%s)", async (url) => {
    const client = createWebClient(DEFAULT_WEB_LIMITS);

    const result = await client.fetch({ url }, new AbortController().signal);

    expect(result).toEqual({ isSuccess: false, reason: "blocked-address" });
  });
});

describe("the guarded lookup", () => {
  it("answers in the single address form too", async () => {
    const lookup = createGuardedLookup(() => true);

    const family = await new Promise<number | undefined>((resolve) => {
      lookup("127.0.0.1", {}, (_error, _address, addressFamily) => {
        resolve(addressFamily);
      });
    });

    expect(family).toBe(4);
  });
});
