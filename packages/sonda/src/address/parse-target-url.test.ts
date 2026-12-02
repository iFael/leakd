import { describe, expect, it } from "vitest";

import { parseTargetUrl } from "./parse-target-url";

describe("parseTargetUrl", () => {
  it.each([
    ["https://meuapp.com.br"],
    ["https://meuapp.com.br/pedidos?pagina=2"],
    ["http://meuapp.vercel.app"],
    ["https://meuapp.com.br:443/"],
    ["https://8.8.8.8/"],
  ])("accepts %s", (address) => {
    expect(parseTargetUrl(address).isSuccess).toBe(true);
  });

  it.each([
    ["ftp://meuapp.com.br", "protocolo que não é web"],
    ["file:///etc/passwd", "arquivo da máquina"],
    ["javascript:alert(1)", "código"],
    ["https://meuapp.com.br:8080", "porta fora do padrão"],
    ["https://meuapp.com.br:22", "porta de acesso remoto"],
    ["https://usuario:senha@meuapp.com.br", "usuário e senha no endereço"],
    ["http://localhost", "a própria máquina pelo nome"],
    ["http://api.localhost", "subdomínio da própria máquina"],
    ["http://servidor", "nome de rede interna"],
    ["http://impressora.local", "rede local"],
    ["http://metadata.google.internal", "metadados da nuvem pelo nome"],
    ["http://roteador.home.arpa", "rede de casa"],
    ["não é um endereço", "texto solto"],
    [`https://meuapp.com.br/${"a".repeat(3000)}`, "endereço gigante"],
  ])("rejects %s (%s)", (address) => {
    expect(parseTargetUrl(address)).toEqual({ isSuccess: false, reason: "invalid-address" });
  });

  it("accepts other ports only when the port policy allows", () => {
    const result = parseTargetUrl("http://127.0.0.1:4321/", () => true);

    expect(result.isSuccess).toBe(true);
  });

  it("accepts an IPv6 address written between brackets", () => {
    expect(parseTargetUrl("https://[2606:4700:4700::1111]/").isSuccess).toBe(true);
  });
});
