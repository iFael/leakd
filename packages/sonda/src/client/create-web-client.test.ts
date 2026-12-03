import { gzipSync } from "node:zlib";

import { afterEach, describe, expect, it } from "vitest";

import { createLabWebClient } from "../testing";
import { DEFAULT_WEB_LIMITS, LEAKD_USER_AGENT } from "./settings";
import type { Handler, TestServer } from "./test-server.test-helper";
import { startTestServer } from "./test-server.test-helper";

const servers: TestServer[] = [];

async function serve(handler: Handler): Promise<TestServer> {
  const server = await startTestServer(handler);
  servers.push(server);
  return server;
}

function fetchWith(url: string, limits = DEFAULT_WEB_LIMITS) {
  return createLabWebClient({ limits }).fetch({ url }, new AbortController().signal);
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
});

describe("web client reading", () => {
  it("returns status, headers, cookies and body", async () => {
    const server = await serve((_request, response) => {
      response.setHeader("Set-Cookie", ["sessao=1; HttpOnly", "tema=escuro"]);
      response.setHeader("X-Powered-By", "Express");
      response.end("<html>oi</html>");
    });

    const result = await fetchWith(`${server.url}/`);

    expect(result).toMatchObject({
      isSuccess: true,
      value: {
        status: 200,
        cookies: ["sessao=1; HttpOnly", "tema=escuro"],
        body: "<html>oi</html>",
        redirects: [],
      },
    });
    expect(result.isSuccess && result.value.headers["x-powered-by"]).toBe("Express");
  });

  it("introduces itself as Leakd on every request", async () => {
    const server = await serve((_request, response) => response.end());

    await fetchWith(server.url);

    expect(server.requests[0]?.headers["user-agent"]).toBe(LEAKD_USER_AGENT);
  });
});

describe("web client answers", () => {
  it("reads compressed answers", async () => {
    const server = await serve((_request, response) => {
      response.setHeader("Content-Encoding", "gzip");
      response.end(gzipSync("conteúdo compactado"));
    });

    const result = await fetchWith(server.url);

    expect(result.isSuccess && result.value.body).toBe("conteúdo compactado");
  });

  it("sends no body back for a HEAD request", async () => {
    const server = await serve((_request, response) => response.end("ignorado"));

    const result = await createLabWebClient().fetch(
      { url: server.url, method: "HEAD" },
      new AbortController().signal,
    );

    expect(result.isSuccess && result.value.body).toBe("");
  });
});

describe("web client limits", () => {
  it("stops reading an answer bigger than the limit", async () => {
    const server = await serve((_request, response) => response.end("x".repeat(2_000)));

    const result = await fetchWith(server.url, { ...DEFAULT_WEB_LIMITS, maximumBodyBytes: 1_000 });

    expect(result).toEqual({ isSuccess: false, reason: "response-too-large" });
  });

  it("blocks a small compressed file that turns huge (compression bomb)", async () => {
    const server = await serve((_request, response) => {
      response.setHeader("Content-Encoding", "gzip");
      response.end(gzipSync("0".repeat(10_000_000)));
    });

    const result = await fetchWith(server.url, {
      ...DEFAULT_WEB_LIMITS,
      maximumBodyBytes: 100_000,
    });

    expect(result).toEqual({ isSuccess: false, reason: "response-too-large" });
  });

  it("gives up on an app that never answers", async () => {
    const server = await serve(() => undefined);

    const result = await fetchWith(server.url, {
      ...DEFAULT_WEB_LIMITS,
      timeLimitPerRequestMs: 50,
    });

    expect(result).toEqual({ isSuccess: false, reason: "time-limit-reached" });
  });
});

describe("web client request limit", () => {
  it("refuses new requests after the analysis limit", async () => {
    const server = await serve((_request, response) => response.end());
    const client = createLabWebClient({ limits: { ...DEFAULT_WEB_LIMITS, maximumRequests: 2 } });
    const signal = new AbortController().signal;

    await client.fetch({ url: server.url }, signal);
    await client.fetch({ url: server.url }, signal);
    const third = await client.fetch({ url: server.url }, signal);

    expect(third).toEqual({ isSuccess: false, reason: "request-limit-reached" });
    expect(server.requests).toHaveLength(2);
  });

  it("reports an app that is not there", async () => {
    const server = await serve((_request, response) => response.end());
    const address = server.url;
    await server.close();

    expect(await fetchWith(address)).toEqual({ isSuccess: false, reason: "unreachable" });
  });
});
