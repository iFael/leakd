import type { Check, CheckContext } from "../check/check";
import type { CheckOutcome } from "../check/check-outcome";
import { inconclusive, notApplicable } from "../check/check-outcome";

/** O resultado de uma verificação dentro de uma análise. */
export interface CheckReport {
  readonly checkId: string;
  readonly outcome: CheckOutcome;
}

export interface RunChecksOptions {
  readonly checks: readonly Check[];
  /** O que toda verificação recebe, menos o aviso de tempo, que é de cada uma. */
  readonly context: Omit<CheckContext, "signal">;
  readonly timeLimitPerCheckMs: number;
  /** Quantas verificações rodam ao mesmo tempo, para não pesar no app analisado. */
  readonly concurrency: number;
}

/**
 * Roda as verificações com tempo máximo cada uma. Uma verificação que trava ou
 * quebra vira "não deu para verificar" e nunca derruba a análise inteira.
 */
export async function runChecks(options: RunChecksOptions): Promise<readonly CheckReport[]> {
  const reports = new Array<CheckReport>(options.checks.length);
  let nextIndex = 0;

  async function runNextChecks(): Promise<void> {
    while (nextIndex < options.checks.length) {
      const index = nextIndex;
      nextIndex += 1;
      const check = options.checks[index];
      if (check === undefined) return;
      reports[index] = { checkId: check.id, outcome: await runOneCheck(check, options) };
    }
  }

  const workerCount = Math.max(1, Math.min(options.concurrency, options.checks.length));
  await Promise.all(Array.from({ length: workerCount }, runNextChecks));
  return reports;
}

async function runOneCheck(check: Check, options: RunChecksOptions): Promise<CheckOutcome> {
  const missingSource = findMissingSource(check, options.context);
  if (missingSource !== undefined) return missingSource;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeLimit = new Promise<CheckOutcome>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(inconclusive("time-limit-reached"));
    }, options.timeLimitPerCheckMs);
  });

  try {
    return await Promise.race([
      check.run({ ...options.context, signal: controller.signal }),
      timeLimit,
    ]);
  } catch {
    // O detalhe do erro não sai do motor: pode conter conteúdo do app analisado.
    return inconclusive("unexpected-error");
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

/**
 * Uma verificação por dentro precisa do que o conector da plataforma dela leu. Sem a
 * plataforma ligada, não se aplica; ligada mas sem leitura, não deu para verificar.
 */
function findMissingSource(
  check: Check,
  context: RunChecksOptions["context"],
): CheckOutcome | undefined {
  if (check.source === "site" || context.inside[check.source] !== undefined) return undefined;
  return context.inside.unreadable?.includes(check.source) === true
    ? inconclusive("platform-unreachable")
    : notApplicable("platform-not-connected");
}
