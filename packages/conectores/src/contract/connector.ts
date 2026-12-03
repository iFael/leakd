import type { InsideSources } from "@leakd/motor";

import type { ConnectorFailure } from "./connector-failure";
import type { PlatformId, PLATFORM_READS } from "./platform";

/** Sucesso ou o motivo da falha, sempre um dos de CONNECTOR_FAILURES. */
export type ConnectorResult<Value> =
  | { readonly isSuccess: true; readonly value: Value }
  | { readonly isSuccess: false; readonly reason: ConnectorFailure };

/** O que a plataforma devolve quando a pessoa autoriza o Leakd (os parâmetros da volta). */
export type AuthorizationCallback = ReadonlyMap<string, string>;

/**
 * Uma conta ligada, como o Leakd guarda. `access` é o acesso de longa duração, já aberto
 * pelo servidor; fica vazio quando a plataforma dá acesso de curta duração a cada uso.
 */
export interface ConnectionGrant {
  readonly externalAccountId: string;
  readonly accountLabel: string;
  readonly access: string | null;
}

/** Um projeto da pessoa na plataforma, como ela reconhece. */
export interface PlatformProject {
  readonly id: string;
  readonly label: string;
  /** Os endereços públicos do projeto, quando a plataforma é uma hospedagem. */
  readonly domains: readonly string[];
  /**
   * O projeto de código ligado a este na própria plataforma, como o repositório do
   * GitHub de um projeto da Vercel. Serve para ligar o código ao app sem perguntar.
   */
  readonly linkedCode?: { readonly platform: PlatformId; readonly projectId: string };
}

/** O que uma plataforma lê do app (código, hospedagem ou banco), no formato do motor. */
export type PlatformReading<Platform extends PlatformId> = NonNullable<
  InsideSources[(typeof PLATFORM_READS)[Platform]]
>;

/** Uma conversa com a plataforma, aberta para uma análise ou para listar os projetos. */
export interface PlatformSession<Platform extends PlatformId> {
  /**
   * O acesso novo, quando a plataforma troca o de longa duração a cada uso. O servidor
   * guarda este no lugar do antigo, que deixa de valer.
   */
  readonly renewedAccess: string | null;
  listProjects(): Promise<ConnectorResult<readonly PlatformProject[]>>;
  read(projectId: string): Promise<ConnectorResult<PlatformReading<Platform>>>;
  /**
   * Uma marca curta da versão atual do projeto, que muda sempre que o projeto muda
   * (no GitHub, a última mudança da branch principal). Serve para saber quando analisar
   * de novo sem ler o projeto inteiro.
   */
  currentVersion(projectId: string): Promise<ConnectorResult<string>>;
}

/**
 * O contrato que toda plataforma (repositório, hospedagem, banco) segue. O Leakd fala só
 * com este contrato, nunca direto com uma plataforma, para não depender de nenhuma delas.
 * Conectores só leem: nunca pedem nem usam permissão de escrita na conta da pessoa.
 */
export interface Connector<Platform extends PlatformId = PlatformId> {
  readonly id: Platform;
  readonly displayName: string;
  readonly accessLevel: "read-only";
  /** O endereço da plataforma onde a pessoa autoriza o Leakd. `state` amarra a volta a ela. */
  authorizationUrl(state: string): string;
  /** Confere com a própria plataforma que a conta é da pessoa e devolve o que guardar. */
  completeAuthorization(
    callback: AuthorizationCallback,
    signal: AbortSignal,
  ): Promise<ConnectorResult<ConnectionGrant>>;
  openSession(
    connection: ConnectionGrant,
    signal: AbortSignal,
  ): Promise<ConnectorResult<PlatformSession<Platform>>>;
  /** Tira o acesso do Leakd na plataforma. Quem chama apaga a conta ligada logo depois. */
  disconnect(connection: ConnectionGrant, signal: AbortSignal): Promise<ConnectorResult<null>>;
}
