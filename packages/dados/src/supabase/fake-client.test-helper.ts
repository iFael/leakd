import type { LeakdClient } from "./leakd-client";

/** Uma resposta do banco, do jeito que o Supabase devolve. */
export interface FakeAnswer {
  readonly data: unknown;
  readonly error: unknown;
}

type FakeStep = readonly [string, ...unknown[]];

export interface FakeCall {
  readonly table: string;
  readonly steps: readonly FakeStep[];
}

type FakeClaims = { readonly sub: string; readonly email?: unknown } | null;

interface FakeClientOptions {
  readonly answer?: FakeAnswer;
  readonly claims?: FakeClaims;
}

const QUERY_STEPS = ["select", "insert", "update", "delete", "eq", "order", "limit", "maybeSingle"];

/** Uma consulta que guarda cada passo (select, eq...) e devolve a resposta combinada no fim. */
function fakeQuery(answer: FakeAnswer, steps: FakeStep[]): unknown {
  const builder: Record<string, unknown> = {
    then: (resolve: (value: FakeAnswer) => unknown) => resolve(answer),
  };
  for (const step of QUERY_STEPS) {
    builder[step] = (...args: unknown[]) => {
      steps.push([step, ...args]);
      return builder;
    };
  }
  return builder;
}

function fakeAuth(claims: FakeClaims): unknown {
  return {
    getClaims: () =>
      Promise.resolve(
        claims === null
          ? { data: null, error: new Error("sem login") }
          : { data: { claims }, error: null },
      ),
  };
}

/** Imita o cliente do Supabase só o bastante para os testes. */
export function createFakeClient({
  answer = { data: null, error: null },
  claims = null,
}: FakeClientOptions = {}): { readonly client: LeakdClient; readonly calls: FakeCall[] } {
  const calls: FakeCall[] = [];
  const client = {
    rpc: (name: string) => {
      calls.push({ table: `rpc:${name}`, steps: [] });
      return Promise.resolve(answer);
    },
    from: (table: string) => {
      const steps: FakeStep[] = [];
      calls.push({ table, steps });
      return fakeQuery(answer, steps);
    },
    auth: fakeAuth(claims),
  };
  return { client: client as unknown as LeakdClient, calls };
}
