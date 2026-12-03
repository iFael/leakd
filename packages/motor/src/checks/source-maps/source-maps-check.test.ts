import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import type { FakePage } from "../../testing/fake-clients.test-helper";
import { createFakeWebClient } from "../../testing/fake-clients.test-helper";
import { MAXIMUM_MAPS_CHECKED, sourceMapsCheck } from "./source-maps-check";

const SCRIPT = "https://app.example/assets/app-1a2b.js";
const REAL_MAP: FakePage = { body: '{"version":3,"sources":["src/app.ts"],"mappings":"AAAA"}' };

function runOn(content: string, pages: Record<string, FakePage>, url = SCRIPT) {
  const { client, visited } = createFakeWebClient(pages);
  const context = createCheckContext({ site: { scripts: [{ url, content }] }, web: client });
  return { outcome: sourceMapsCheck.run(context), visited };
}

function locations(outcome: CheckOutcome): readonly (string | undefined)[] {
  return outcome.status === "failed" ? outcome.findings.map((finding) => finding.location) : [];
}

describe("source maps", () => {
  it("reports the map cited at the end of the script", async () => {
    const { outcome } = runOn("codigo()\n//# sourceMappingURL=app-1a2b.js.map", {
      "https://app.example/assets/app-1a2b.js.map": REAL_MAP,
    });

    expect(locations(await outcome)).toEqual(["https://app.example/assets/app-1a2b.js.map"]);
  });

  it("tries the same address with .map when the script cites nothing", async () => {
    const { outcome } = runOn("codigo()", { [`${SCRIPT}.map`]: REAL_MAP }, `${SCRIPT}?v=2`);

    expect(locations(await outcome)).toEqual([`${SCRIPT}.map`]);
  });

  it("passes when the map is missing or the answer is not a map", async () => {
    const missing = runOn("codigo()", {});
    const page = runOn("codigo()", { [`${SCRIPT}.map`]: { body: "<html>Início</html>" } });
    const error = runOn("codigo()", { [`${SCRIPT}.map`]: { ...REAL_MAP, status: 404 } });

    expect(await missing.outcome).toEqual({ status: "passed" });
    expect(await page.outcome).toEqual({ status: "passed" });
    expect(await error.outcome).toEqual({ status: "passed" });
  });

  it("never follows a map on another site or written inside the script", async () => {
    const other = runOn("x()\n//# sourceMappingURL=https://outro.example/app.js.map", {});
    const inline = runOn("x()\n//# sourceMappingURL=data:application/json;base64,e30=", {});

    expect(await other.outcome).toEqual({ status: "passed" });
    expect(other.visited).toEqual([]);
    expect(await inline.outcome).toEqual({ status: "passed" });
    expect(inline.visited).toEqual([]);
  });
});

describe("source maps limits", () => {
  it("does not apply to a site without scripts of its own", async () => {
    expect(await sourceMapsCheck.run(createCheckContext())).toEqual({
      status: "not-applicable",
      reason: "feature-not-found",
    });
  });

  it("checks only a few scripts", async () => {
    const { client, visited } = createFakeWebClient({});
    const scriptList = Array.from({ length: 9 }, (_, index) => ({
      url: `https://app.example/s${String(index)}.js`,
      content: "x()",
    }));

    await sourceMapsCheck.run(createCheckContext({ site: { scripts: scriptList }, web: client }));

    expect(visited).toHaveLength(MAXIMUM_MAPS_CHECKED);
  });
});
