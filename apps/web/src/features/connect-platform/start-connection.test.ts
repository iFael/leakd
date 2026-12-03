import type { Connector } from "@leakd/conectores";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getConnectors } from "@/shared/motor/connectors";

import { CONNECTION_STATE_COOKIE } from "./connection-state";
import { startConnection } from "./start-connection";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/motor/connectors", () => ({ getConnectors: vi.fn() }));

const REQUEST_URL = "https://leakd.com.br/conectar/github/inicio";

beforeEach(() => {
  vi.mocked(getConnectors).mockReturnValue([
    {
      id: "github",
      authorizationUrl: (state: string) =>
        `https://github.com/apps/leakd/installations/new?state=${state}`,
    } as unknown as Connector,
  ]);
});

describe("startConnection", () => {
  it("sends the person to the platform with a state kept in a server-only cookie", () => {
    const response = startConnection("github", REQUEST_URL);

    const cookie = response.cookies.get(CONNECTION_STATE_COOKIE);
    expect(response.headers.get("location")).toBe(
      `https://github.com/apps/leakd/installations/new?state=${cookie?.value ?? ""}`,
    );
    expect(cookie).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/conectar/github/retorno",
    });
  });

  it("goes back to the platform list for a platform the Leakd does not connect to", () => {
    for (const platform of ["netlify", "vercel"]) {
      const response = startConnection(platform, REQUEST_URL);

      expect(response.headers.get("location")).toBe("https://leakd.com.br/conectar");
      expect(response.cookies.get(CONNECTION_STATE_COOKIE)).toBeUndefined();
    }
  });
});
