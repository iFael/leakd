import { describe, expect, it } from "vitest";

import type { CheckOutcome } from "../../check/check-outcome";
import { createCheckContext } from "../../testing/check-context.test-helper";
import { scripts } from "../../testing/site-snapshot.test-helper";
import { jwtWithRole } from "../../testing/token.test-helper";
import { clientSecretsCheck } from "./client-secrets-check";

// As chaves de teste são montadas na hora, para o texto do arquivo não ter
// nada com cara de chave de verdade (o robô de segredos do repositório barraria).
const STRIPE_SECRET = ["sk", "live", "a1B2".repeat(6)].join("_");
const STRIPE_PUBLIC = ["pk", "live", "a1B2".repeat(6)].join("_");
const AWS_KEY_ID = ["AKIA", "EXEMPLO0EXEMPLO0"].join("");
const OPENAI_KEY = ["sk", "proj", "x".repeat(40)].join("-");
const DATABASE_URL = ["postgresql://usuario", "senha@banco.exemplo:5432/app"].join(":");

function runOn(html: string, ...scriptContents: string[]): Promise<CheckOutcome> {
  return clientSecretsCheck.run(
    createCheckContext({ site: { html, scripts: scripts(...scriptContents) } }),
  );
}

function summarize(outcome: CheckOutcome): readonly string[] {
  if (outcome.status !== "failed") return [];
  return outcome.findings.map(
    (finding) => `${finding.problemId} @ ${finding.location ?? ""} (${finding.evidence ?? ""})`,
  );
}

describe("client secrets", () => {
  it("passes a site with only keys that are meant to be public", async () => {
    const anonymousKey = jwtWithRole("anon");
    const outcome = await runOn(`<script>Stripe("${STRIPE_PUBLIC}")</script>`, anonymousKey);

    expect(outcome).toEqual({ status: "passed" });
  });

  it("reports each kind of secret once per file, showing only its first characters", async () => {
    const outcome = await runOn(
      `<script>const pagamento = "${STRIPE_SECRET}";</script>`,
      `const ia = "${OPENAI_KEY}"; const outra = "${OPENAI_KEY}x"; const aws = "${AWS_KEY_ID}";`,
    );

    expect(summarize(outcome)).toEqual([
      "payment-key @ https://app.example/ (Stripe, começa com sk_l…)",
      "cloud-key @ https://app.example/script-0.js (Amazon (AWS), começa com AKIA…)",
      "ai-key @ https://app.example/script-0.js (OpenAI, começa com sk-p…)",
    ]);
  });

  it("finds the Supabase key that skips every access rule", async () => {
    const outcome = await runOn("", `createClient(url, "${jwtWithRole("service_role")}")`);

    expect(summarize(outcome)).toEqual([
      "database-key @ https://app.example/script-0.js (Supabase (service_role), começa com eyJh…)",
    ]);
  });

  it("finds a database address with the password inside", async () => {
    const outcome = await runOn("", `const banco = "${DATABASE_URL}";`);

    expect(outcome.status === "failed" && outcome.findings[0].severity).toBe("critical");
  });

  it("never keeps the whole secret", async () => {
    const outcome = await runOn(`<script>"${STRIPE_SECRET}"</script>`);

    expect(JSON.stringify(outcome)).not.toContain(STRIPE_SECRET);
  });

  it("ignores tokens that cannot be read", async () => {
    const broken = ["eyJ" + "a".repeat(20), "eyJ" + "!".repeat(1) + "b".repeat(20), "c".repeat(20)];

    expect(await runOn(broken.join("."))).toEqual({ status: "passed" });
  });
});

describe("client secrets with hostile input", () => {
  it("reads a huge script full of near-misses quickly", async () => {
    const nearMisses = "sk_live_ AKIA eyJ.eyJ. postgres://a:b ".repeat(50_000);
    const started = performance.now();

    await runOn("", nearMisses);

    expect(performance.now() - started).toBeLessThan(1_000);
  });
});
