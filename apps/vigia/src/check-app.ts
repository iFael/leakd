import type { DueApp, EventLog, MonitorDesk, OwnerContact } from "@leakd/dados/motor";
import type { AnalysisRecorder } from "@leakd/dados/motor";
import type { OwnershipRegistry } from "@leakd/dados";
import {
  createHostingDomainsReader,
  createInsideReader,
  recheckOwnership,
  runAndRecord,
} from "@leakd/execucao";
import type { InsideReaderParts, InternetClients } from "@leakd/execucao";

import { renderEmail } from "./email/layout";
import { newProblemsEmail, proofGoneEmail } from "./email/messages";
import type { SendEmail } from "./email/send-email";
import { findNewProblems } from "./new-problems";

export interface MonitorDeps {
  readonly desk: MonitorDesk;
  readonly recorder: AnalysisRecorder;
  readonly registry: OwnershipRegistry;
  readonly log: EventLog;
  readonly sendEmail: SendEmail;
  readonly createClients: () => InternetClients;
  /** Para ler os apps por dentro, pelas plataformas ligadas. Sem ele, só de fora. */
  readonly inside?: InsideReaderParts;
  /** Endereço do site, para os links dos e-mails (ex.: https://leakd.com.br). */
  readonly siteUrl: string;
  readonly now: Date;
  readonly analysisTimeLimitInMs?: number;
}

/** Motivos gravados quando o vigia não chega a analisar o app. */
export const PROOF_GONE = "proof-gone";
const APP_UNREACHABLE = "unreachable";

/** Como terminou a vez de um app na rodada. */
export type AppOutcome = "analyzed" | "alerted" | "proof-gone" | "skipped" | "failed";

/** O app da vez, com o contato do dono lido antes de conferir a prova. */
interface AppTurn {
  readonly app: DueApp;
  readonly owner: OwnerContact | null;
}

/** Confere a prova, analisa de novo e avisa o dono se apareceu problema novo. */
export async function checkApp(app: DueApp, deps: MonitorDeps): Promise<AppOutcome> {
  const contact = await deps.desk.getOwnerContact(app.ownerId);
  const turn = { app, owner: contact.isSuccess ? contact.value : null };
  const proof = await recheckOwnership(app, {
    clients: deps.createClients(),
    registry: deps.registry,
    readHostingDomains: deps.inside && createHostingDomainsReader(deps.inside),
  });
  if (proof === "proof-gone") {
    await deps.log.record({
      level: "warn",
      event: "monitor.proof-gone",
      details: { appId: app.id },
    });
    await recordWithoutAnalysis(app, PROOF_GONE, deps);
    await warnProofGone(turn, deps);
    return "proof-gone";
  }
  if (proof !== "holds") {
    const details = { appId: app.id };
    await deps.log.record({ level: "warn", event: "monitor.skipped", outcome: proof, details });
    await recordWithoutAnalysis(app, APP_UNREACHABLE, deps);
    return "skipped";
  }
  const analysisId = await analyze(app, deps);
  return analysisId === undefined ? "failed" : alertNewProblems(turn, analysisId, deps);
}

/** Começa e roda a análise. Devolve o id, ou nada quando nem deu para começar. */
async function analyze(app: DueApp, deps: MonitorDeps): Promise<string | undefined> {
  const started = await deps.recorder.start(app.id, app.ownerId, "monitor");
  if (!started.isSuccess) {
    await deps.log.record({
      level: "error",
      event: "monitor.start-failed",
      details: { appId: app.id },
    });
    return undefined;
  }
  const analysisId = started.value;
  await deps.log.record({
    level: "info",
    event: "analysis.started",
    details: { analysisId, by: "monitor" },
  });
  const timeLimit = deps.analysisTimeLimitInMs;
  await runAndRecord({
    analysisId,
    address: app.address,
    recorder: deps.recorder,
    clients: deps.createClients(),
    log: deps.log,
    ...(deps.inside === undefined ? {} : { readInside: createInsideReader(app.id, deps.inside) }),
    ...(timeLimit === undefined ? {} : { timeLimitInMs: timeLimit }),
  });
  return analysisId;
}

async function alertNewProblems(
  { app, owner }: AppTurn,
  analysisId: string,
  deps: MonitorDeps,
): Promise<AppOutcome> {
  const findings = await deps.desk.getFindings(analysisId);
  if (!findings.isSuccess || findings.value === null) return "analyzed";
  const previous = await deps.desk.getPreviousFindings(app.id, analysisId);
  if (!previous.isSuccess) return "analyzed";
  const problems = findNewProblems(previous.value, findings.value);
  if (problems.length === 0 || !owner?.wantsNewProblemEmail) return "analyzed";
  const email = newProblemsEmail({
    displayName: owner.displayName,
    appName: app.name,
    problems,
    analysisUrl: `${deps.siteUrl}/analises/${analysisId}`,
  });
  const sent = await deps.sendEmail({
    to: owner.email,
    subject: email.subject,
    ...renderEmail(email.content),
    idempotencyKey: `new-problems-${analysisId}`,
  });
  await deps.log.record({
    level: sent.isSuccess ? "info" : "error",
    event: sent.isSuccess ? "alert-email.sent" : "alert-email.failed",
    outcome: "new-problems",
    details: { analysisId, problems: problems.length },
  });
  return sent.isSuccess ? "alerted" : "failed";
}

async function warnProofGone({ app, owner }: AppTurn, deps: MonitorDeps): Promise<void> {
  if (!owner?.wantsNewProblemEmail) return;
  const email = proofGoneEmail(owner.displayName, app.name, `${deps.siteUrl}/provar?app=${app.id}`);
  const day = deps.now.toISOString().slice(0, 10);
  const sent = await deps.sendEmail({
    to: owner.email,
    subject: email.subject,
    ...renderEmail(email.content),
    idempotencyKey: `proof-gone-${app.id}-${day}`,
  });
  await deps.log.record({
    level: sent.isSuccess ? "info" : "error",
    event: sent.isSuccess ? "alert-email.sent" : "alert-email.failed",
    outcome: "proof-gone",
    details: { appId: app.id },
  });
}

/**
 * Grava a vez do vigia sem analisar: a pessoa vê por que não houve análise e o app só
 * volta para a fila na semana seguinte. Se a prova já foi apagada, o banco recusa, e o
 * app sai da fila sozinho.
 */
async function recordWithoutAnalysis(
  app: DueApp,
  reason: string,
  deps: MonitorDeps,
): Promise<void> {
  const started = await deps.recorder.start(app.id, app.ownerId, "monitor");
  if (started.isSuccess) await deps.recorder.finishUnreachable(started.value, reason);
}
