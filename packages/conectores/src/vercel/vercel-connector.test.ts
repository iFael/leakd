import { describe, expect, it } from "vitest";

import {
  DOMAINS,
  fakeVercel,
  formOf,
  GRANT,
  issueToken,
  json,
  on,
  openSession,
  PROJECT,
  signal,
} from "./fake-vercel.test-helper";

describe("Vercel connector, reading projects", () => {
  it("asks for a 1-hour access of the installation, never one that lasts", async () => {
    const { calls } = await openSession();

    expect(formOf(calls[0])).toEqual({
      grant_type: "client_credentials",
      installation_id: "icfg_123",
      client_id: "oac_teste",
      client_secret: "segredo-de-teste",
    });
  });

  it("lists the projects with the GitHub repository linked to each", async () => {
    const { session, calls } = await openSession(
      on("GET", "/v10/projects", () =>
        json({ projects: [PROJECT, { id: "prj_2", name: "blog" }], pagination: { next: null } }),
      ),
    );

    await expect(session.listProjects()).resolves.toEqual({
      isSuccess: true,
      value: [
        {
          id: "prj_1",
          label: "loja",
          domains: [],
          linkedCode: { platform: "github", projectId: "987" },
        },
        { id: "prj_2", label: "blog", domains: [] },
      ],
    });
    expect(calls[1]?.url).toContain("teamId=team_1");
    expect(calls[1]?.headers.authorization).toBe("Bearer acesso-de-1-hora");
  });
});

describe("Vercel connector, long project lists", () => {
  it("follows the pages of a long project list", async () => {
    let page = 0;
    const { session } = await openSession(
      on("GET", "/v10/projects", () => {
        page += 1;
        return json({
          projects: [{ id: `prj_${String(page)}`, name: `app-${String(page)}` }],
          pagination: { next: page === 1 ? 1700000000000 : null },
        });
      }),
    );

    const listed = await session.listProjects();

    expect(listed.isSuccess && listed.value.map((project) => project.id)).toEqual([
      "prj_1",
      "prj_2",
    ]);
  });
});

describe("Vercel connector, reading a project", () => {
  it("reads only the settings that matter, with the confirmed domains", async () => {
    const { session } = await openSession(
      on("GET", "/v9/projects/prj_1", () => json(PROJECT)),
      on("GET", "/v9/projects/prj_1/domains", () => json(DOMAINS)),
    );

    await expect(session.read("prj_1")).resolves.toEqual({
      isSuccess: true,
      value: {
        projectLabel: "loja",
        domains: ["loja.com.br", "loja.vercel.app"],
        isSourcePublic: false,
        arePreviewsPublic: false,
      },
    });
  });

  it("tells when the code is public and the previews open to anyone", async () => {
    const { session } = await openSession(
      on("GET", "/v9/projects/prj_1", () =>
        json({ ...PROJECT, publicSource: true, ssoProtection: null }),
      ),
      on("GET", "/v9/projects/prj_1/domains", () => json(DOMAINS)),
    );

    const read = await session.read("prj_1");

    expect(read.isSuccess && [read.value.isSourcePublic, read.value.arePreviewsPublic]).toEqual([
      true,
      true,
    ]);
  });
});

describe("Vercel connector, preview protection", () => {
  it("counts a password on the previews as protection", async () => {
    const { session } = await openSession(
      on("GET", "/v9/projects/prj_1", () =>
        json({
          ...PROJECT,
          ssoProtection: null,
          passwordProtection: { deploymentType: "preview" },
        }),
      ),
      on("GET", "/v9/projects/prj_1/domains", () => json(DOMAINS)),
    );

    const read = await session.read("prj_1");

    expect(read.isSuccess && read.value.arePreviewsPublic).toBe(false);
  });
});

describe("Vercel connector, project versions and gone projects", () => {
  it("changes the version mark only when a setting changes", async () => {
    let isSourcePublic = false;
    const { session } = await openSession(
      on("GET", "/v9/projects/prj_1", () => json({ ...PROJECT, publicSource: isSourcePublic })),
      on("GET", "/v9/projects/prj_1/domains", () => json(DOMAINS)),
    );

    const first = await session.currentVersion("prj_1");
    const same = await session.currentVersion("prj_1");
    isSourcePublic = true;
    const changed = await session.currentVersion("prj_1");

    expect(first).toEqual(same);
    expect(changed).not.toEqual(first);
  });

  it("reports a removed project as not found", async () => {
    const { session } = await openSession();

    await expect(session.read("prj_1")).resolves.toEqual({
      isSuccess: false,
      reason: "project-not-found",
    });
  });
});

describe("Vercel connector, access taken away", () => {
  it("knows the person removed the integration when Vercel refuses the access", async () => {
    const { connector } = fakeVercel(
      on("POST", "/v2/oauth/access_token", () => json({ error: "invalid_grant" }, 400)),
    );

    await expect(connector.openSession(GRANT, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "access-revoked",
    });
  });

  it("removes its own installation when the person disconnects", async () => {
    const { connector, calls } = fakeVercel(
      issueToken,
      on(
        "DELETE",
        "/v1/integrations/configuration/icfg_123",
        () => new Response(null, { status: 204 }),
      ),
    );

    await expect(connector.disconnect(GRANT, signal)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    expect(calls[1]?.url).toContain("teamId=team_1");
  });

  it("does not claim it removed the installation when Vercel says no", async () => {
    const { connector } = fakeVercel(
      issueToken,
      on("DELETE", "/v1/integrations/configuration/icfg_123", () => json({}, 403)),
    );

    await expect(connector.disconnect(GRANT, signal)).resolves.toEqual({
      isSuccess: false,
      reason: "authorization-refused",
    });
  });
});
