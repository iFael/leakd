import { createVerify } from "node:crypto";
import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { createGitHubConnector } from "./github-connector";
import type { Route } from "./fake-github.test-helper";
import { publicKey, SETTINGS, fakeGitHub, json, on, signal } from "./fake-github.test-helper";

const INSTALLATION = { externalAccountId: "123", accountLabel: "ana", access: null };

function installationToken(): Route {
  return on("POST", "/app/installations/123/access_tokens", () => json({ token: "ghs_hora" }));
}

describe("GitHub connector, opening a session", () => {
  it("asks for a 1-hour read-only access signed by the app", async () => {
    const { connector, calls } = fakeGitHub(installationToken());

    const session = await connector.openSession(INSTALLATION, signal);

    expect(session.isSuccess && session.value.renewedAccess).toBeNull();
    const [call] = calls;
    expect(call?.body).toBe(
      JSON.stringify({ permissions: { contents: "read", metadata: "read" } }),
    );
    const jwt = (call?.headers.authorization ?? "").replace("Bearer ", "");
    const [header, payload, signature] = jwt.split(".");
    const isSigned = createVerify("RSA-SHA256")
      .update(`${header ?? ""}.${payload ?? ""}`)
      .verify(publicKey, Buffer.from(signature ?? "", "base64url"));
    expect(isSigned).toBe(true);
    expect(JSON.parse(Buffer.from(payload ?? "", "base64url").toString())).toMatchObject({
      iss: "Iv1.teste",
    });
  });

  it("says the platform is unavailable when the app key cannot sign", async () => {
    const connector = createGitHubConnector(
      { ...SETTINGS, privateKey: "chave-quebrada" },
      { fetchPage: () => Promise.reject(new Error("não deveria chamar")) },
    );

    await expect(connector.openSession(INSTALLATION, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "platform-unavailable",
    });
    await expect(connector.disconnect(INSTALLATION, signal)).resolves.toMatchObject({
      reason: "platform-unavailable",
    });
  });

  it("tells when the person removed the app on GitHub", async () => {
    const { connector } = fakeGitHub();

    await expect(connector.openSession(INSTALLATION, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "access-revoked",
    });
  });
});

describe("GitHub connector, listing", () => {
  it("lists the repositories the person chose", async () => {
    const { connector } = fakeGitHub(
      installationToken(),
      on("GET", "/installation/repositories?per_page=100&page=1", () =>
        json({ repositories: [{ id: 42, full_name: "ana/loja" }, { id: "x" }] }),
      ),
    );

    const session = await connector.openSession(INSTALLATION, signal);
    if (!session.isSuccess) throw new Error("deveria abrir");

    await expect(session.value.listProjects()).resolves.toEqual({
      isSuccess: true,
      value: [{ id: "42", label: "ana/loja", domains: [] }],
    });
  });
});

function tarball(files: Record<string, string>): Uint8Array {
  const blocks = Object.entries(files).flatMap(([name, text]) => {
    const header = new Uint8Array(512);
    const bytes = new TextEncoder().encode(text);
    header.set(new TextEncoder().encode(`ana-loja-abc/${name}`), 0);
    header.set(
      new TextEncoder().encode(`${bytes.byteLength.toString(8).padStart(11, "0")}\0`),
      124,
    );
    header[156] = "0".charCodeAt(0);
    const content = new Uint8Array(Math.ceil(bytes.byteLength / 512) * 512);
    content.set(bytes);
    return [header, content];
  });
  return gzipSync(Buffer.concat([...blocks, new Uint8Array(1024)]));
}

const SHA = "a".repeat(40);

function repositoryRoutes(): Route[] {
  return [
    installationToken(),
    on("GET", "/repositories/42", () => json({ full_name: "ana/loja", default_branch: "main" })),
    on(
      "GET",
      "/repositories/42/tarball/main",
      () =>
        new Response(null, {
          status: 302,
          headers: { location: "https://codeload.github.com/ana/loja/legacy.tar.gz/main?token=t" },
        }),
    ),
    (call) =>
      call.url.startsWith("https://codeload.github.com/")
        ? new Response(tarball({ ".env": "SENHA=1", "src/a.ts": "ok" }))
        : undefined,
    on("GET", "/repositories/42/commits?sha=main&per_page=10", () => json([{ sha: SHA }])),
    on("GET", "/repositories/42/commits?sha=main&per_page=1", () => json([{ sha: SHA }])),
    on("GET", `/repositories/42/commits/${SHA}`, () =>
      json({ files: [{ filename: "config.js", patch: "@@ -1 +1 @@\n-velho\n+const chave = 1;" }] }),
    ),
  ];
}

describe("GitHub connector, reading a repository", () => {
  it("reads the current code and the recent changes in memory", async () => {
    const { connector, calls } = fakeGitHub(...repositoryRoutes());
    const session = await connector.openSession(INSTALLATION, signal);
    if (!session.isSuccess) throw new Error("deveria abrir");

    const reading = await session.value.read("42");

    expect(reading).toEqual({
      isSuccess: true,
      value: {
        projectLabel: "ana/loja",
        files: [
          { path: ".env", text: "SENHA=1" },
          { path: "src/a.ts", text: "ok" },
        ],
        skippedFiles: 0,
        recentChanges: [
          { changeId: "aaaaaaa", path: "config.js", addedLines: ["const chave = 1;"] },
        ],
      },
    });
    const download = calls.find((call) => call.url.startsWith("https://codeload"));
    expect(download?.headers.authorization).toBeUndefined();
  });

  it("refuses a repository id that is not a number", async () => {
    const { connector, calls } = fakeGitHub(installationToken());
    const session = await connector.openSession(INSTALLATION, signal);
    if (!session.isSuccess) throw new Error("deveria abrir");

    await expect(session.value.read("../user")).resolves.toEqual({
      isSuccess: false,
      reason: "project-not-found",
    });
    expect(calls).toHaveLength(1);
  });
});

describe("GitHub connector, watching for changes", () => {
  it("tells the last change of the main branch", async () => {
    const { connector } = fakeGitHub(...repositoryRoutes());
    const session = await connector.openSession(INSTALLATION, signal);
    if (!session.isSuccess) throw new Error("deveria abrir");

    await expect(session.value.currentVersion("42")).resolves.toEqual({
      isSuccess: true,
      value: SHA,
    });
    await expect(session.value.currentVersion("../x")).resolves.toEqual({
      isSuccess: false,
      reason: "project-not-found",
    });
  });

  it("refuses an answer that is not a change", async () => {
    const { connector } = fakeGitHub(
      installationToken(),
      on("GET", "/repositories/42", () => json({ full_name: "ana/loja", default_branch: "main" })),
      on("GET", "/repositories/42/commits?sha=main&per_page=1", () => json([{ sha: "x" }])),
    );
    const session = await connector.openSession(INSTALLATION, signal);
    if (!session.isSuccess) throw new Error("deveria abrir");

    await expect(session.value.currentVersion("42")).resolves.toEqual({
      isSuccess: false,
      reason: "unexpected-response",
    });
  });
});

describe("GitHub connector, disconnecting", () => {
  it("removes the app from the person's account", async () => {
    const { connector, calls } = fakeGitHub(
      on("DELETE", "/app/installations/123", () => new Response(null, { status: 204 })),
    );

    await expect(connector.disconnect(INSTALLATION, signal)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[0]?.method).toBe("DELETE");
  });

  it("counts an app already removed as disconnected", async () => {
    const { connector } = fakeGitHub();

    await expect(connector.disconnect(INSTALLATION, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "access-revoked",
    });
  });
});
