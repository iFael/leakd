"use server";

import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { MonitoredApp } from "@leakd/dados";
import { ANALYSIS_RECORDER_ERRORS } from "@leakd/dados/motor";
import { createInternetClients, recheckOwnership, runAndRecord } from "@leakd/execucao";
import { after } from "next/server";
import { redirect } from "next/navigation";

import { getAnalysisRecorder, getOwnershipRegistry } from "@/shared/motor/motor-services";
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
  const proofProblem = await checkProofStillHolds(app.value);
  if (proofProblem !== undefined) return { errorMessage: proofProblem };
  const recorder = getAnalysisRecorder();
  const started = await recorder?.start(app.value.id, person.value.id, "person");
  if (recorder === undefined || !started?.isSuccess) {
    return {
      errorMessage: describeStartFailure(started?.isSuccess === false ? started.reason : undefined),
    };
  }
  const analysisId = started.value;
  // A análise segue depois da resposta: a pessoa já vê a tela de progresso.
  after(() =>
    runAndRecord({
      analysisId,
      address: app.value.address,
      recorder,
      clients: createInternetClients(),
    }),
  );
  redirect(analysisPath(analysisId));
}

const PROOF_PROBLEMS = {
  holds: undefined,
  "not-proven": START_ANALYSIS_ERRORS.notProven,
  "proof-gone": START_ANALYSIS_ERRORS.proofGone,
  unavailable: START_ANALYSIS_ERRORS.unavailable,
} as const;

async function checkProofStillHolds(app: MonitoredApp): Promise<string | undefined> {
  const check = await recheckOwnership(app, createInternetClients(), getOwnershipRegistry());
  return PROOF_PROBLEMS[check];
}

function describeStartFailure(reason: string | undefined): string {
  if (reason === ANALYSIS_RECORDER_ERRORS.alreadyRunning)
    return START_ANALYSIS_ERRORS.alreadyRunning;
  if (reason === ANALYSIS_RECORDER_ERRORS.notAllowed) return START_ANALYSIS_ERRORS.notProven;
  if (reason === ANALYSIS_RECORDER_ERRORS.tooMany) return START_ANALYSIS_ERRORS.tooMany;
  return START_ANALYSIS_ERRORS.unavailable;
}
