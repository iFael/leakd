"use server";

import { createAppStore } from "@leakd/dados";
import type { MonitoredApp } from "@leakd/dados";
import { SITE_OWNERSHIP_METHODS, verifyOwnership } from "@leakd/motor";
import type { Result, SiteOwnershipMethod } from "@leakd/motor";
import { createInternetClients } from "@leakd/execucao";
import { redirect } from "next/navigation";

import { normalizeAppAddress } from "@/shared/app-address/app-address";
import { getOwnershipRegistry } from "@/shared/motor/motor-services";
import { proveOwnershipPath } from "@/shared/routes/routes";
import { createSupabaseServerClient } from "@/shared/supabase/server-client";

import {
  CONFIRMED_STATE,
  failedState,
  OWNERSHIP_CHECK_ERRORS,
  toOwnershipCheckState,
} from "./ownership-check-state";
import type { OwnershipCheckState } from "./ownership-check-state";
import { START_PROOF_ERRORS } from "./start-proof-state";
import type { StartProofState } from "./start-proof-state";

/** Tempo máximo de uma conferência, somando a página e o domínio. */
const CHECK_TIME_LIMIT_IN_MS = 20_000;

/** Guarda o app na conta (ou acha o que já estava) e leva para a tela de prova. */
export async function startOwnershipProof(typedAddress: string): Promise<StartProofState> {
  const address = normalizeAppAddress(typedAddress);
  if (address === undefined) return { errorMessage: START_PROOF_ERRORS.invalidAddress };
  const app = await findOrAddApp(address);
  if (!app.isSuccess) return { errorMessage: START_PROOF_ERRORS.unavailable };
  redirect(proveOwnershipPath(app.value.id));
}

async function findOrAddApp(address: string): Promise<Result<MonitoredApp>> {
  const apps = createAppStore(await createSupabaseServerClient());
  const findExisting = async (): Promise<Result<MonitoredApp> | undefined> => {
    const list = await apps.listApps();
    if (!list.isSuccess) return list;
    const existing = list.value.find((app) => app.address === address);
    return existing && { isSuccess: true, value: existing };
  };
  const existing = await findExisting();
  if (existing !== undefined) return existing;
  const added = await apps.addApp({ name: new URL(address).hostname, address });
  // Dois cliques ao mesmo tempo: o banco recusa o repetido e o primeiro já está lá.
  return added.isSuccess ? added : ((await findExisting()) ?? added);
}

/**
 * Confere a prova de um app da pessoa e, se achou, grava pelo acesso do motor.
 * O código e o endereço vêm sempre do banco, nunca do navegador.
 */
export async function checkOwnership(appId: string, method: string): Promise<OwnershipCheckState> {
  if (!isProofMethod(method)) return failedState(OWNERSHIP_CHECK_ERRORS.appNotFound);
  const app = await createAppStore(await createSupabaseServerClient()).getApp(appId);
  if (!app.isSuccess) return failedState(OWNERSHIP_CHECK_ERRORS.appNotFound);
  const result = await verifyOwnership({
    address: app.value.address,
    token: app.value.ownership.token,
    method,
    ...createInternetClients(),
    signal: AbortSignal.timeout(CHECK_TIME_LIMIT_IN_MS),
  });
  if (result !== "confirmed") return toOwnershipCheckState(result, method);
  const saved = await getOwnershipRegistry()?.recordProof(app.value.id, method);
  return saved?.isSuccess === true ? CONFIRMED_STATE : failedState(OWNERSHIP_CHECK_ERRORS.notSaved);
}

function isProofMethod(method: string): method is SiteOwnershipMethod {
  return (SITE_OWNERSHIP_METHODS as readonly string[]).includes(method);
}
