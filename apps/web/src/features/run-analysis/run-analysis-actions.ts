"use server";

import { createAppStore, readCurrentPerson } from "@leakd/dados";
import type { MonitoredApp } from "@leakd/dados";
import { ANALYSIS_RECORDER_ERRORS } from "@leakd/dados/motor";
import { verifyOwnership } from "@leakd/motor";
import { after } from "next/server";
import { redirect } from "next/navigation";

import {
  createInternetClients,
  getAnalysisRecorder,
  getOwnershipRegistry,
} from "@/shared/motor/motor-services";
import { analysisPath } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import { runAndRecord } from "./run-and-record";
import { START_ANALYSIS_ERRORS } from "./start-analysis-state";
import type { StartAnalysisState } from "./start-analysis-state";

/** Tempo para conferir de novo a prova de dono antes de analisar. */
const PROOF_CHECK_TIME_LIMIT_IN_MS = 20_000;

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
  const started = await recorder?.start(app.value.id, person.value.id);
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

async function checkProofStillHolds(app: MonitoredApp): Promise<string | undefined> {
  const { method, token } = app.ownership;
  if (method === null) return START_ANALYSIS_ERRORS.notProven;
  const result = await verifyOwnership({
    address: app.address,
    token,
    method,
    ...createInternetClients(),
    signal: AbortSignal.timeout(PROOF_CHECK_TIME_LIMIT_IN_MS),
  });
  if (result === "confirmed") return undefined;
  // O código sumiu: a prova deixa de valer até a pessoa confirmar de novo.
  if (result === "code-not-found") await getOwnershipRegistry()?.clearProof(app.id);
  const isProofGone = result === "code-not-found" || result === "redirected-elsewhere";
  return isProofGone ? START_ANALYSIS_ERRORS.proofGone : START_ANALYSIS_ERRORS.unavailable;
}

function describeStartFailure(reason: string | undefined): string {
  if (reason === ANALYSIS_RECORDER_ERRORS.alreadyRunning)
    return START_ANALYSIS_ERRORS.alreadyRunning;
  if (reason === ANALYSIS_RECORDER_ERRORS.notAllowed) return START_ANALYSIS_ERRORS.notProven;
  return START_ANALYSIS_ERRORS.unavailable;
}
