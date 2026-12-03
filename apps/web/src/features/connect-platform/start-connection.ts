import "server-only";

import { findConnector, isPlatformId } from "@leakd/conectores";
import { NextResponse } from "next/server";

import { getConnectors } from "@/shared/motor/connectors";
import { connectReturnPath, ROUTES } from "@/shared/routes/routes";

import {
  CONNECTION_STATE_COOKIE,
  CONNECTION_STATE_MAX_AGE_SECONDS,
  createConnectionState,
} from "./connection-state";

/**
 * Leva a pessoa até a plataforma para autorizar o Leakd, guardando num cookie só do
 * servidor o estado que a volta precisa trazer igual.
 */
export function startConnection(platform: string, requestUrl: string): NextResponse {
  const connector = isPlatformId(platform) ? findConnector(getConnectors(), platform) : undefined;
  if (connector === undefined) {
    return NextResponse.redirect(new URL(ROUTES.connectPlatform, requestUrl));
  }
  const state = createConnectionState();
  const response = NextResponse.redirect(connector.authorizationUrl(state));
  response.cookies.set(CONNECTION_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax",
    path: connectReturnPath(connector.id),
    maxAge: CONNECTION_STATE_MAX_AGE_SECONDS,
  });
  return response;
}
