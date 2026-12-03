import type { Instrumentation } from "next";

/** "/analises/[id]" vira "analises-id": só a forma da rota, nunca o endereço com ids. */
export function toRouteWord(routePath: string): string {
  const word = routePath
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return /^[a-z]/.test(word) ? word : "home";
}

/**
 * Todo erro inesperado do servidor vira um registro do sistema. Guarda só o tipo de
 * erro e a rota: a mensagem pode conter dados da pessoa, então nunca é guardada.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { getEventLog } = await import("@/shared/motor/motor-services");
  const name = error instanceof Error ? error.name : "unknown";
  await getEventLog().record({
    level: "error",
    event: "request.failed",
    outcome: toRouteWord(name),
    details: { route: toRouteWord(context.routePath), kind: context.routeType },
  });
};
