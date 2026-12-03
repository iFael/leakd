import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import type { CodeSource } from "../../inside/inside-sources";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { codeSecretsCheck } from "./code-secrets-check";

// As chaves de teste são montadas na hora, para o robô de segredos do repositório não barrar.
const STRIPE_SECRET = ["sk", "live", "a1B2".repeat(6)].join("_");
const OPENAI_KEY = ["sk", "proj", "x".repeat(40)].join("-");

function code(changes: Partial<CodeSource>): CodeSource {
  return { projectLabel: "ana/loja", files: [], recentChanges: [], skippedFiles: 0, ...changes };
}

function runOn(source: CodeSource): Promise<CheckOutcome> {
  return codeSecretsCheck.run(createCheckContext({ inside: { code: source } }));
}

function summarize(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [outcome.status];
  return outcome.findings.map(
    (finding) => `${finding.problemId} @ ${finding.location ?? ""} (${finding.evidence ?? ""})`,
  );
}

describe("code secrets", () => {
  it("passes code that reads its keys from the environment", async () => {
    const outcome = await runOn(
      code({ files: [{ path: "src/pagamento.ts", text: "const chave = process.env.STRIPE;" }] }),
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("finds keys in the code even when they never reach the site", async () => {
    const outcome = await runOn(
      code({
        files: [
          { path: "server/pagamento.ts", text: `const chave = "${STRIPE_SECRET}";` },
          { path: "logo.png", text: null },
        ],
      }),
    );

    expect(summarize(outcome)).toEqual([
      "payment-key-in-code @ server/pagamento.ts (Stripe, começa com sk_l…)",
    ]);
  });

  it("finds keys that were removed but are still in the recent history, once per key", async () => {
    const outcome = await runOn(
      code({
        files: [{ path: "ia.ts", text: `const k = "${OPENAI_KEY}";` }],
        recentChanges: [
          { changeId: "abc1234", path: "ia.ts", addedLines: [`const k = "${OPENAI_KEY}";`] },
          { changeId: "def5678", path: "config.js", addedLines: [`k: "${STRIPE_SECRET}"`] },
        ],
      }),
    );

    expect(summarize(outcome)).toEqual([
      "ai-key-in-code @ ia.ts (OpenAI, começa com sk-p…)",
      "payment-key-in-code @ config.js (mudança def5678) (Stripe, começa com sk_l…)",
    ]);
  });
});

describe("code secrets, limits", () => {
  it("leaves whole secret files, like .env, to the secret files check", async () => {
    const outcome = await runOn(
      code({ files: [{ path: ".env", text: `STRIPE=${STRIPE_SECRET}` }] }),
    );

    expect(outcome).toEqual({ status: "passed" });
  });

  it("does not apply when no repository is connected", async () => {
    await expect(codeSecretsCheck.run(createCheckContext())).resolves.toEqual({
      status: "not-applicable",
      reason: "platform-not-connected",
    });
  });
});
