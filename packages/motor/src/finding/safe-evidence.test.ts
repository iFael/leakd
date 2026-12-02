import { describe, expect, it } from "vitest";

import { describeEvidence, maskSecret, VISIBLE_SECRET_PREFIX_LENGTH } from "./safe-evidence";

describe("maskSecret", () => {
  it("keeps only the beginning of the secret visible", () => {
    const evidence = maskSecret("chave-de-exemplo-123456");

    expect(evidence).toBe("chav…");
  });

  it("never reveals more than the visible prefix", () => {
    const secret = "a".repeat(100);

    const evidence = maskSecret(secret);

    expect(evidence.replace("…", "")).toHaveLength(VISIBLE_SECRET_PREFIX_LENGTH);
  });
});

describe("describeEvidence", () => {
  it("keeps a short description as it is", () => {
    expect(describeEvidence("A tabela pode ser lida sem login")).toBe(
      "A tabela pode ser lida sem login",
    );
  });

  it("cuts descriptions that are too long", () => {
    const evidence = describeEvidence("x".repeat(500));

    expect(evidence.length).toBe(200);
  });
});
