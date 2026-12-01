import { describe, expect, it } from "vitest";

import { siteOrigin } from "./site-origin";

const SITE_URL = "https://leakd.com.br";

describe("siteOrigin", () => {
  it("uses the public address on the real site", () => {
    expect(siteOrigin({ siteUrl: SITE_URL, vercelEnvironment: "production" })).toBe(SITE_URL);
  });

  it("uses the preview address on a Vercel preview", () => {
    const origin = siteOrigin({
      siteUrl: SITE_URL,
      vercelEnvironment: "preview",
      vercelBranchUrl: "leakd-git-x-ifaels-projects.vercel.app",
    });

    expect(origin).toBe("https://leakd-git-x-ifaels-projects.vercel.app");
  });

  it("uses the public address when running locally", () => {
    expect(siteOrigin({ siteUrl: "http://localhost:3000" })).toBe("http://localhost:3000");
  });
});
