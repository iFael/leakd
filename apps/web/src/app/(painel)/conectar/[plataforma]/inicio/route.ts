import type { NextRequest, NextResponse } from "next/server";

import { startConnection } from "@/features/connect-platform/start-connection";

interface RouteContext {
  readonly params: Promise<{ readonly plataforma: string }>;
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { plataforma } = await context.params;
  return startConnection(plataforma, request.url);
}
