"use server";

import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { MonitoredApp } from "@leakd/dados";
import { ANALYSIS_RECORDER_ERRORS } from "@leakd/dados/motor";
import type { EventLog } from "@leakd/dados/motor";
import {
  createHostingDomainsReader,
  createInsideReader,
  createInternetClients,
  recheckOwnership,
  runAndRecord,
} from "@leakd/execucao";
import type { InsideReader } from "@leakd/execucao";
import { after } from "next/server";
import { redirect } from "next/navigation";

import { getConnectors } from "@/shared/motor/connectors";
import {
  getAnalysisRecorder,
  getConnectionDesk,
  getEventLog,
  getOwnershipRegistry,
} from "@/shared/motor/motor-services";
import { analysisPath } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { START_ANALYSIS_ERRORS } from "./start-analysis-state";
import type { StartAnalysisState } from "./start-analysis-state";

/**
 * Começa a análise de um app da pessoa. O endereço vem sempre do banco, nunca do
 * navegador, e a prova de dono é conferida de novo: o Leakd só analisa app de quem manda nele.
 */
export async function startAnalysis(appId: string): Promise<StartAnalysisState> {
  const client = await createSupabaseServerClient();
  const [app, person] = await Promise.all([
    createAppStore(client).getApp(appId),
    readCurrentPerson(client),
  ]);
  if (!app.isSuccess || !person.isSuccess)
    return { errorMessage: START_ANALYSIS_ERRORS.appNotFound };
  const log = getEventLog();
  const proofProblem = await checkProofStillHolds(app.value);
  if (proofProblem !== undefined) return refuseStart(log, proofProblem);
  const recorder = getAnalysisRecorder();
  const started = await recorder?.start(app.value.id, person.value.id, "person");
  if (recorder === undefined || !started?.isSuccess) {
    return refuseStart(
      log,
      describeStartFailure(started?.isSuccess === false ? started.reason : undefined),
    );
  }
  const analysisId = started.value;
  await log.record({
    level: "info",
    event: "analysis.started",
    details: { analysisId, by: "person" },
  });
  // A análise segue depois da resposta: a pessoa já vê a tela de progresso.
  after(() =>
    runAndRecord({
      analysisId,
      address: app.value.address,
      recorder,
      log,
      clients: createInternetClients(),
      ...withInsideReader(app.value.id),
    }),
  );
  redirect(analysisPath(analysisId));
}

/** A leitura por dentro, pelas plataformas ligadas ao app, quando o cofre está configurado. */
function withInsideReader(appId: string): { readInside?: InsideReader } {
  const desk = getConnectionDesk();
  return desk === undefined
    ? {}
    : { readInside: createInsideReader(appId, { connectors: getConnectors(), desk }) };
}

interface StartProblem {
  /** Palavra curta para o registro do sistema. */
  readonly outcome: string;
  /** O que a pessoa lê na tela. */
  readonly message: string;
}

const PROOF_PROBLEMS = {
  holds: undefined,
  "not-proven": START_ANALYSIS_ERRORS.notProven,
  "proof-gone": START_ANALYSIS_ERRORS.proofGone,
  unavailable: START_ANALYSIS_ERRORS.unavailable,
} as const;

async function checkProofStillHolds(app: MonitoredApp): Promise<StartProblem | undefined> {
  const desk = getConnectionDesk();
  const check = await recheckOwnership(app, {
    clients: createInternetClients(),
    registry: getOwnershipRegistry(),
    readHostingDomains:
      desk === undefined
        ? undefined
        : createHostingDomainsReader({ connectors: getConnectors(), desk }),
  });
  const message = PROOF_PROBLEMS[check];
  return message === undefined ? undefined : { outcome: check, message };
}

async function refuseStart(log: EventLog, problem: StartProblem): Promise<StartAnalysisState> {
  await log.record({ level: "warn", event: "analysis.start-refused", outcome: problem.outcome });
  return { errorMessage: problem.message };
}

function describeStartFailure(reason: string | undefined): StartProblem {
  if (reason === ANALYSIS_RECORDER_ERRORS.alreadyRunning)
    return { outcome: "already-running", message: START_ANALYSIS_ERRORS.alreadyRunning };
  if (reason === ANALYSIS_RECORDER_ERRORS.notAllowed)
    return { outcome: "not-proven", message: START_ANALYSIS_ERRORS.notProven };
  if (reason === ANALYSIS_RECORDER_ERRORS.tooMany)
    return { outcome: "hourly-limit", message: START_ANALYSIS_ERRORS.tooMany };
  return { outcome: "database-unavailable", message: START_ANALYSIS_ERRORS.unavailable };
}
