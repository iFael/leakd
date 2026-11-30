import type { Result, Target } from "@leakd/motor";

/**
 * O contrato que toda plataforma (repositório, hospedagem, banco) segue.
 * O Leakd fala só com este contrato, nunca direto com uma plataforma,
 * para não depender de nenhuma delas.
 */
export interface Connector {
  readonly id: string;
  readonly displayName: string;
  /** Conectores só leem: nunca alteram nada na conta da pessoa. */
  readonly accessLevel: "read-only";
  /** Lista os apps da pessoa nesta plataforma, prontos para análise. */
  listTargets(): Promise<Result<readonly Target[]>>;
}
