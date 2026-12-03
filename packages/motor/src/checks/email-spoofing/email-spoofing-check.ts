import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive, notApplicable } from "../../check/check-outcome";
import type { DnsRecordType } from "../../dns/dns-client";
import type { CheckProblem, Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import { describeEvidence } from "../../finding/safe-evidence";
import { findGuide } from "../../guide/fix-guide";
import { toInconclusiveReason } from "../shared/probe-paths";
import {
  domainAndParents,
  isIpAddress,
  isOnSharedHosting,
  siteHostname,
} from "../shared/site-domain";
import { EMAIL_SPOOFING_GUIDES } from "./email-spoofing-guides";
import {
  EMAIL_SPOOFING_CHECK_ID as CHECK_ID,
  EMAIL_SPOOFING_PROBLEMS as PROBLEMS,
} from "./email-spoofing-problems";

/** Os registros de e-mail de um domínio que recebe e-mail. */
interface MailRecords {
  readonly domain: string;
  readonly spf: string | undefined;
  readonly dmarc: string | undefined;
}

/** Se alguém consegue mandar e-mail falso em nome do domínio do app (SPF e DMARC). */
export const emailSpoofingCheck: Check = {
  id: CHECK_ID,
  title: "E-mails falsos em nome do seu domínio",
  category: "domain",
  source: "site",
  references: [{ source: "owasp-top-10", code: "A05:2021" }],
  problems: Object.values(PROBLEMS),
  run: async (context) => {
    const hostname = siteHostname(context.site.url);
    if (isIpAddress(hostname) || isOnSharedHosting(hostname))
      return notApplicable("feature-not-found");
    const records = await readMailRecords(context, hostname);
    if ("outcome" in records) return records.outcome;
    if (records.value === undefined) return notApplicable("feature-not-found");
    return failedWith(judge(records.value));
  },
  describeFix: (finding) => findGuide(EMAIL_SPOOFING_GUIDES, finding),
};

/** O que se leu do DNS, ou o resultado da verificação quando não deu para ler. */
type Lookup<Value> = { readonly value: Value } | { readonly outcome: CheckOutcome };

async function readMailRecords(
  context: CheckContext,
  hostname: string,
): Promise<Lookup<MailRecords | undefined>> {
  for (const domain of domainAndParents(hostname)) {
    const mail = await lookup(context, domain, "MX");
    if ("outcome" in mail) return mail;
    if (mail.value.length === 0) continue;
    const texts = await lookup(context, domain, "TXT");
    if ("outcome" in texts) return texts;
    const dmarcTexts = await lookup(context, `_dmarc.${domain}`, "TXT");
    if ("outcome" in dmarcTexts) return dmarcTexts;
    const spf = findRecord(texts.value, "v=spf1");
    return { value: { domain, spf, dmarc: findRecord(dmarcTexts.value, "v=dmarc1") } };
  }
  // O domínio não recebe e-mail: sem caixa de e-mail, não há para quem mandar golpe em nome dele.
  return { value: undefined };
}

/** Consulta o DNS. Nome que não existe é lista vazia; o resto que falhou não deixa concluir. */
async function lookup(
  context: CheckContext,
  name: string,
  type: DnsRecordType,
): Promise<Lookup<readonly string[]>> {
  const answer = await context.dns.resolve(name, type, context.signal);
  if (answer.isSuccess) return { value: answer.value };
  if (answer.reason === "name-not-found") return { value: [] };
  return { outcome: inconclusive(toInconclusiveReason(answer.reason)) };
}

function findRecord(texts: readonly string[], prefix: string): string | undefined {
  return texts
    .map((text) => text.replace(/^"|"$/g, "").trim())
    .find((text) => text.toLowerCase().startsWith(prefix));
}

function judge({ domain, spf, dmarc }: MailRecords): readonly Finding[] {
  const found = (problem: CheckProblem, evidence?: string): Finding =>
    createFinding(CHECK_ID, problem, {
      location: domain,
      ...(evidence === undefined ? {} : { evidence: describeEvidence(evidence) }),
    });
  const findings: Finding[] = [];
  if (spf === undefined) findings.push(found(PROBLEMS.noSpf));
  else if (/[+?]all\b/i.test(spf))
    findings.push(found(PROBLEMS.spfAllowsAnyone, "a regra termina liberando todos"));
  if (dmarc === undefined) findings.push(found(PROBLEMS.noDmarc));
  else if (/(?:^|;)\s{0,4}p\s{0,4}=\s{0,4}none\b/i.test(dmarc))
    findings.push(found(PROBLEMS.dmarcNotEnforced, "p=none"));
  return findings;
}
