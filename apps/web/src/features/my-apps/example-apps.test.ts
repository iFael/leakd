import { describe, expect, it } from "vitest";

import { EXAMPLE_APPS, summarizeApps } from "./example-apps";
import type { MonitoredApp } from "./example-apps";

const [dangerApp, warningApp] = EXAMPLE_APPS as [MonitoredApp, MonitoredApp, ...MonitoredApp[]];

describe("summarizeApps", () => {
  it("counts the apps that need attention", () => {
    expect(summarizeApps(EXAMPLE_APPS)).toBe("4 apps · 1 precisa de atenção agora");
    expect(summarizeApps([dangerApp, dangerApp])).toBe("2 apps · 2 precisam de atenção agora");
  });

  it("says when nothing needs attention", () => {
    expect(summarizeApps([warningApp])).toBe("1 app · nenhum precisa de atenção agora");
  });

  it("says when there is no app yet", () => {
    expect(summarizeApps([])).toBe("Nenhum app vigiado ainda");
  });
});
