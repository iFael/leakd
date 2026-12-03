import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import type { GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { toInconclusiveReason } from "../shared/probe-paths";
import {
  isIpAddress,
  isOnSharedHosting,
  registeredDomain,
  siteHostname,
} from "../shared/site-domain";
import { findSubdomains } from "./find-subdomains";
import type { TakeoverService } from "./takeover-services";
import { findTakeoverService } from "./takeover-services";

const CHECK_ID = "abandoned-subdomain";

const PROBLEM = {
  id: "abandoned-subdomain",
  severity: "high",
  title: "Um subdomínio aponta para um serviço que não existe mais e pode ser tomado",
} as const satisfies CheckProblem;

const GUIDES: GuideBook = {
  [PROBLEM.id]: (finding) => {
    const name = finding.location ?? "um subdomínio";
    return {
      explanation: `O endereço ${name} ainda aponta para um serviço (${finding.evidence ?? "externo"}) que foi apagado. Qualquer pessoa pode criar um espaço com o mesmo nome nesse serviço e passar a controlar ${name}: publicar páginas falsas com o seu nome e até ler cookies do seu domínio.`,
      aiInstruction: askAssistant(
        `O subdomínio ${name} aponta (CNAME) para um serviço que não existe mais. Me ajude a decidir: se ele não é usado, remova o registro no DNS; se é usado, recrie o serviço com o mesmo nome antes de qualquer outra pessoa.`,
      ),
      manualIntroduction:
        "No painel de DNS do domínio, apague o registro CNAME desse subdomínio se ele não é mais usado. Se ainda é usado, recrie o espaço no serviço com o mesmo nome. O registro a apagar é parecido com este:",
      manualCode: `${name}  CNAME  nome-antigo.servico.com`,
      fixedConfirmation: `${name} não aparece mais no DNS, ou abre o seu próprio conteúdo.`,
    };
  },
};

/** Subdomínios que apontam para espaços apagados em outros serviços (dá para tomar). */
export const abandonedSubdomainCheck: Check = {
  id: CHECK_ID,
  title: "Subdomínios sem dono",
  category: "domain",
  source: "site",
  references: [{ source: "owasp-top-10", code: "A05:2021" }],
  problems: [PROBLEM],
  run: async (context) => {
    const hostname = siteHostname(context.site.url);
    const domain = registeredDomain(hostname);
    if (domain === undefined || isIpAddress(hostname) || isOnSharedHosting(hostname)) {
      return notApplicable("feature-not-found");
    }
    return checkNames(context, findSubdomains(context.site, hostname, domain));
  },
  describeFix: (finding) => findGuide(GUIDES, finding),
};

async function checkNames(context: CheckContext, names: readonly string[]): Promise<CheckOutcome> {
  const findings: Finding[] = [];
  let unfinished: CheckOutcome | undefined;
  // Um nome por vez, para não pesar no DNS.
  for (const name of names) {
    const result = await checkName(context, name);
    if (result === undefined) continue;
    if ("checkId" in result) findings.push(result);
    else unfinished ??= result;
  }
  if (findings.length === 0 && unfinished !== undefined) return unfinished;
  return failedWith(findings);
}

/** O problema do nome, o resultado quando não deu para saber, ou nada se está tudo certo. */
async function checkName(
  context: CheckContext,
  name: string,
): Promise<Finding | CheckOutcome | undefined> {
  const alias = await context.dns.resolve(name, "CNAME", context.signal);
  if (!alias.isSuccess) {
    return alias.reason === "name-not-found"
      ? undefined
      : inconclusive(toInconclusiveReason(alias.reason));
  }
  const target = alias.value[0];
  const service = target === undefined ? undefined : findTakeoverService(target);
  if (target === undefined || service === undefined) return undefined;
  const isAbandoned = await isTargetAbandoned(context, { name, target, service });
  if (typeof isAbandoned !== "boolean") return isAbandoned;
  if (!isAbandoned) return undefined;
  return createFinding(CHECK_ID, PROBLEM, {
    location: name,
    evidence: describeEvidence(`aponta para ${service.name}, mas o espaço não existe mais`),
  });
}

interface Pointer {
  readonly name: string;
  readonly target: string;
  readonly service: TakeoverService;
}

async function isTargetAbandoned(
  context: CheckContext,
  pointer: Pointer,
): Promise<boolean | CheckOutcome> {
  const address = await context.dns.resolve(pointer.target.replace(/\.$/, ""), "A", context.signal);
  if (!address.isSuccess) {
    return (
      address.reason === "name-not-found" || inconclusive(toInconclusiveReason(address.reason))
    );
  }
  const sign = pointer.service.missingPageSign;
  if (sign === undefined) return false;
  const page = await context.web.fetch({ url: `https://${pointer.name}/` }, context.signal);
  if (!page.isSuccess) return inconclusive(toInconclusiveReason(page.reason));
  return sign.test(page.value.body.slice(0, 65_536));
}
