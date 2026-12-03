import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { CONNECTION_STATE_COOKIE } from "@/features/connect-platform/connection-state";
import { finishConnection } from "@/features/connect-platform/finish-connection";

interface RouteContext {
  readonly params: Promise<{ readonly plataforma: string }>;
}

/** A volta da plataforma depois que a pessoa autoriza o Leakd. O estado só vale uma vez. */
export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { plataforma } = await context.params;
  const savedState = request.cookies.get(CONNECTION_STATE_COOKIE)?.value;
  const path = await finishConnection(plataforma, request.nextUrl.searchParams, savedState);
  const response = NextResponse.redirect(new URL(path, request.url));
  response.cookies.delete({ name: CONNECTION_STATE_COOKIE, path: request.nextUrl.pathname });
  return response;
}
