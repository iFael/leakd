import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import type { PageScript } from "../../technology/site-snapshot";

const CHECK_ID = "source-maps";

const PROBLEM = {
  id: "source-map-public",
  severity: "medium",
  title: "O código original do app está publicado (arquivos .map)",
} as const satisfies CheckProblem;

/** Quantos scripts têm o mapa procurado, no máximo, para não pesar no app. */
export const MAXIMUM_MAPS_CHECKED = 5;

// O comentário que aponta o mapa fica no fim do script. Tamanho limitado.
const MAP_COMMENT = /\/\/[#@]\s{0,4}sourceMappingURL=([^\s'"]{1,2048})\s*$/;
const MAP_SHAPE = /"version"\s{0,8}:\s{0,8}3[\s\S]{0,2000}"(?:sources|mappings)"/;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding): FixGuide => ({
    explanation: `O arquivo ${finding.location ?? ".map"} está aberto para qualquer pessoa. Ele entrega o código original do seu app, com comentários, nomes e a lógica completa, o que facilita muito achar falhas e endereços escondidos.`,
    aiInstruction: askAssistant(
      "Meu site publica os arquivos .map (source maps) junto com o código. Configure o build de produção para não gerar ou não publicar esses arquivos. Se eu usar um serviço de monitoramento de erros, envie os mapas só para ele, sem deixá-los no site.",
    ),
    manualIntroduction:
      "Desligue os mapas no build de produção. Exemplo para Next.js (no Vite, use build.sourcemap: false):",
    manualCode: "// next.config.js\nmodule.exports = {\n  productionBrowserSourceMaps: false,\n};",
    fixedConfirmation: 'O endereço do arquivo .map responde "não encontrado".',
  }),
};

/** Mapas do código (.map) publicados, que entregam o código original do app. */
export const sourceMapsCheck: Check = {
  id: CHECK_ID,
  title: "Código original fora do ar",
  category: "exposure",
  source: "site",
  references: [{ source: "owasp-top-10", code: "A05:2021" }],
  problems: [PROBLEM],
  run: checkSourceMaps,
  describeFix: (finding) => findGuide(GUIDES, finding),
};

async function checkSourceMaps(context: CheckContext): Promise<CheckOutcome> {
  const scripts = context.site.scripts.slice(0, MAXIMUM_MAPS_CHECKED);
  if (scripts.length === 0) return notApplicable("feature-not-found");
  const findings: Finding[] = [];
  // Um por vez, para não pesar no app.
  for (const script of scripts) {
    const mapUrl = findMapUrl(script);
    if (mapUrl === undefined) continue;
    const map = await context.web.fetch({ url: mapUrl }, context.signal);
    if (map.isSuccess && map.value.status === 200 && MAP_SHAPE.test(map.value.body)) {
      findings.push(createFinding(CHECK_ID, PROBLEM, { location: mapUrl }));
    }
  }
  return failedWith(findings);
}

/** O mapa citado no fim do script ou, sem citação, o mesmo endereço com .map. Só no próprio site. */
function findMapUrl(script: PageScript): string | undefined {
  const cited = MAP_COMMENT.exec(script.content.slice(-4096))?.[1];
  const candidate = cited ?? `${script.url.split(/[?#]/, 1)[0] ?? script.url}.map`;
  if (candidate.startsWith("data:") || !URL.canParse(candidate, script.url)) return undefined;
  const url = new URL(candidate, script.url);
  return url.origin === new URL(script.url).origin ? url.href : undefined;
}
