import "server-only";

import { createAppStore } from "@leakd/dados";

import { createSupabaseServerClient } from "@/shared/supabase/server-client";

/** O que a tela de prova precisa saber de um app. */
export interface AppToProve {
  readonly id: string;
  readonly address: string;
  readonly token: string;
  readonly isProven: boolean;
}

/** Um app da pessoa para provar. O de outra pessoa (ou inexistente) volta undefined. */
export async function loadAppToProve(appId: string): Promise<AppToProve | undefined> {
  const app = await createAppStore(await createSupabaseServerClient()).getApp(appId);
  if (!app.isSuccess) return undefined;
  const { id, address, ownership } = app.value;
  return { id, address, token: ownership.token, isProven: ownership.method !== null };
}
