import { afterEach, describe, expect, it, vi } from "vitest";

import { getEventLog } from "@/shared/motor/motor-services";

import { onRequestError, toRouteWord } from "./instrumentation";

vi.mock("@/shared/motor/motor-services", () => ({ getEventLog: vi.fn() }));

const CONTEXT = {
  routerKind: "App Router",
  routePath: "/analises/[id]",
  routeType: "render",
  renderSource: "react-server-components",
  revalidateReason: undefined,
} as const;
const REQUEST = { path: "/analises/123?email=ana@exemplo.com", method: "GET", headers: {} };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("onRequestError", () => {
  it("records the kind of error and the route shape, never the message or the address", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    const record = vi.fn(() => Promise.resolve());
    vi.mocked(getEventLog).mockReturnValue({ record });

    await onRequestError(new TypeError("falhou para ana@exemplo.com"), REQUEST, CONTEXT);

    expect(record).toHaveBeenCalledWith({
      level: "error",
      event: "request.failed",
      outcome: "typeerror",
      details: { route: "analises-id", kind: "render" },
    });
    expect(JSON.stringify(record.mock.calls)).not.toContain("ana@");
  });

  it("does nothing outside the Node.js server", async () => {
    vi.stubEnv("NEXT_RUNTIME", "edge");

    await onRequestError(new Error("x"), REQUEST, CONTEXT);

    expect(getEventLog).not.toHaveBeenCalled();
  });
});

describe("toRouteWord", () => {
  it.each([
    ["/", "home"],
    ["/meus-apps", "meus-apps"],
    ["/analises/[id]/[finding]", "analises-id-finding"],
  ])("turns %s into %s", (route, word) => {
    expect(toRouteWord(route)).toBe(word);
  });
});
