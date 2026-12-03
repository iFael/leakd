import { describe, expect, it, vi } from "vitest";

import { escapeHtml, renderEmail } from "./layout";
import { newProblemsEmail, proofGoneEmail, subjectName, weeklySummaryEmail } from "./messages";
import { createResendSender, SEND_EMAIL_FAILED } from "./send-email";

describe("renderEmail", () => {
  it("escapes every text that comes from people, in the HTML", () => {
    const email = newProblemsEmail({
      displayName: "<b>Ana</b> Souza",
      appName: '<img src=x onerror="alert(1)">',
      problems: [{ title: "Sem política", severity: "medium" }],
      analysisUrl: "https://leakd.com.br/analises/a-1",
    });

    const { html, text } = renderEmail(email.content);

    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(html).toContain("Olá, &lt;b&gt;Ana&lt;/b&gt;!");
    expect(text).toContain("Ver a verificação: https://leakd.com.br/analises/a-1");
    expect(text).toContain("- Sem política (médio)");
  });

  it("escapes quotes and ampersands", () => {
    expect(escapeHtml(`a & b's "c"`)).toBe("a &amp; b&#39;s &quot;c&quot;");
  });
});

describe("messages", () => {
  it("counts the new problems and lists at most five", () => {
    const problems = Array.from({ length: 7 }, (_, index) => ({
      title: `Problema ${String(index)}`,
      severity: "high" as const,
    }));

    const email = newProblemsEmail({
      displayName: "",
      appName: "Loja",
      problems,
      analysisUrl: "u",
    });

    expect(email.subject).toBe("7 problemas novos em Loja");
    expect(email.content.title).toBe("7 problemas novos em Loja");
    expect(email.content.paragraphs[0]).toBe("Olá!");
    expect(email.content.items).toHaveLength(6);
    expect(email.content.items?.at(-1)).toBe("e mais 2");
  });

  it("talks about one problem in the singular", () => {
    const email = newProblemsEmail({
      displayName: "Ana",
      appName: "Loja",
      problems: [{ title: "Chave exposta", severity: "critical" }],
      analysisUrl: "u",
    });

    expect(email.subject).toBe("1 problema novo em Loja");
    expect(email.content.title).toBe("1 problema novo em Loja");
  });
});

describe("other messages", () => {
  it("keeps the subject on one short line", () => {
    expect(subjectName(`Loja\r\nBcc: x@y.com${"a".repeat(80)}`)).toHaveLength(60);
    expect(subjectName("Loja\nNova")).toBe("Loja Nova");
  });

  it("warns that the proof is gone and summarizes the week", () => {
    expect(proofGoneEmail("Ana", "Loja", "https://x/provar").subject).toBe(
      "A vigilância de Loja parou",
    );
    const summary = weeklySummaryEmail(
      "Ana",
      [
        { name: "Loja", score: 82 },
        { name: "Blog", score: null },
      ],
      "https://x/meus-apps",
    );
    expect(summary.content.items).toEqual(["Loja: 82 de 100", "Blog: ainda sem nota"]);
  });
});

describe("createResendSender", () => {
  const EMAIL = {
    to: "ana@exemplo.com",
    subject: "s",
    html: "h",
    text: "t",
    idempotencyKey: "k-1",
  };

  it("sends through Resend with the key and the idempotency key", async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response("{}", { status: 200 })));

    await expect(createResendSender("chave-de-exemplo", fetchImpl)(EMAIL)).resolves.toEqual({
      isSuccess: true,
      value: null,
    });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({
      Authorization: "Bearer chave-de-exemplo",
      "Idempotency-Key": "k-1",
    });
    expect(JSON.parse(init.body as string)).toMatchObject({
      from: "Leakd <avisos@leakd.com.br>",
      to: ["ana@exemplo.com"],
    });
  });

  it("fails without throwing when Resend refuses or does not answer", async () => {
    const refused = vi.fn(() => Promise.resolve(new Response("{}", { status: 422 })));
    const down = vi.fn(() => Promise.reject(new Error("caiu")));
    const failed = { isSuccess: false, reason: SEND_EMAIL_FAILED };

    await expect(createResendSender("k", refused)(EMAIL)).resolves.toEqual(failed);
    await expect(createResendSender("k", down)(EMAIL)).resolves.toEqual(failed);
  });
});
