import { describe, expect, it } from "vitest";

import {
  domainAndParents,
  isIpAddress,
  isOnSharedHosting,
  registeredDomain,
  siteHostname,
} from "./site-domain";

describe("site domain", () => {
  it("climbs from the site name to the registered domain, never to the public suffix", () => {
    expect(domainAndParents("app.loja.com.br")).toEqual(["app.loja.com.br", "loja.com.br"]);
    expect(domainAndParents("painel.app.exemplo.com")).toEqual([
      "painel.app.exemplo.com",
      "app.exemplo.com",
      "exemplo.com",
    ]);
    expect(registeredDomain("loja.io")).toBe("loja.io");
    expect(registeredDomain("com.br")).toBeUndefined();
  });

  it("recognizes addresses that are not the person's own domain", () => {
    expect(isOnSharedHosting("meu-app.vercel.app")).toBe(true);
    expect(isOnSharedHosting("vercel.app.loja.com")).toBe(false);
    expect(isIpAddress("192.168.0.10")).toBe(true);
    expect(isIpAddress("[::1]")).toBe(true);
    expect(isIpAddress("loja.com")).toBe(false);
    expect(siteHostname("https://App.Loja.com.br/x")).toBe("app.loja.com.br");
  });
});
