import { describe, expect, it } from "vitest";

import type { Finding } from "../finding/finding";
import type { FixGuide } from "./fix-guide";
import { askAssistant, findGuide } from "./fix-guide";

const GUIDE: FixGuide = {
  explanation: "Explicação",
  aiInstruction: askAssistant("Corrija."),
  manualIntroduction: "Faça assim:",
  manualCode: "código",
  fixedConfirmation: "Resolvido.",
};

function findingFor(problemId: string): Finding {
  return { checkId: "exemplo", problemId, severity: "low", title: "Exemplo", location: "/painel" };
}

describe("findGuide", () => {
  it("finds a fixed guide or builds one for where the problem appeared", () => {
    const book = {
      fixed: GUIDE,
      located: (finding: Finding) => ({ ...GUIDE, explanation: `Em ${finding.location ?? ""}` }),
    };

    expect(findGuide(book, findingFor("fixed"))).toBe(GUIDE);
    expect(findGuide(book, findingFor("located")).explanation).toBe("Em /painel");
  });

  it("refuses a problem without a guide", () => {
    expect(() => findGuide({}, findingFor("desconhecido"))).toThrow("Problema sem guia");
  });

  it("always ends the instruction for the assistant the same way", () => {
    expect(GUIDE.aiInstruction).toBe("Corrija. Não altere nenhuma outra parte do app.");
  });
});
