/**
 * O que os conectores leram do app por dentro, já no formato do Leakd. O motor não sabe
 * de que plataforma veio cada parte: só o conector conhece o GitHub, a Vercel ou o Supabase.
 * Cada parte só existe quando a pessoa ligou a plataforma e escolheu o projeto do app.
 */
export interface InsideSources {
  readonly code?: CodeSource;
  readonly hosting?: HostingSource;
  readonly database?: DatabaseSource;
  /**
   * As plataformas ligadas que não deu para ler nesta análise (fora do ar, acesso tirado,
   * tempo esgotado). As verificações delas saem como "não deu para verificar", nunca
   * como "passou" nem como "não se aplica".
   */
  readonly unreadable?: readonly InsideSourceKind[];
}

export const INSIDE_SOURCE_KINDS = ["code", "hosting", "database"] as const;

export type InsideSourceKind = (typeof INSIDE_SOURCE_KINDS)[number];

/** Nenhuma plataforma ligada: só a leitura de fora, como um visitante. */
export const NO_INSIDE_SOURCES: InsideSources = {};

/** Um arquivo de texto do repositório, lido na memória e descartado no fim da análise. */
export interface CodeFile {
  readonly path: string;
  readonly text: string;
}

/** Linhas acrescentadas numa mudança recente do histórico. */
export interface CodeChange {
  /** O começo do código da mudança (commit), para a pessoa achar no histórico. */
  readonly changeId: string;
  readonly path: string;
  readonly addedLines: readonly string[];
}

/** O código do app. Arquivos grandes demais ou que não são texto ficam de fora e são contados. */
export interface CodeSource {
  readonly projectLabel: string;
  readonly files: readonly CodeFile[];
  readonly recentChanges: readonly CodeChange[];
  readonly skippedFiles: number;
}

/** As configurações do projeto na hospedagem que importam para a segurança. */
export interface HostingSource {
  readonly projectLabel: string;
  readonly domains: readonly string[];
  /** Qualquer pessoa consegue ver o código e os registros de montagem do projeto. */
  readonly isSourcePublic: boolean;
  /** Qualquer pessoa consegue abrir as versões de teste (prévias). */
  readonly arePreviewsPublic: boolean;
}

export interface DatabaseTable {
  readonly schema: string;
  readonly name: string;
  readonly hasRowSecurity: boolean;
  /** A tabela pode ser pedida por quem visita o app, pela API pública do banco. */
  readonly isReachableByVisitors: boolean;
}

export const DATABASE_COMMANDS = ["select", "insert", "update", "delete", "all"] as const;

export type DatabaseCommand = (typeof DATABASE_COMMANDS)[number];

/** Uma regra de acesso de uma tabela. As expressões são o texto da regra, nunca dados. */
export interface DatabasePolicy {
  readonly schema: string;
  readonly table: string;
  readonly name: string;
  readonly command: DatabaseCommand;
  readonly roles: readonly string[];
  readonly usingExpression: string | null;
  readonly checkExpression: string | null;
}

export interface DatabaseFunction {
  readonly schema: string;
  readonly name: string;
  /** Roda com o poder de quem criou a função, e não de quem chama. */
  readonly runsAsOwner: boolean;
  readonly isCallableByVisitors: boolean;
}

export interface StorageBucket {
  readonly name: string;
  readonly isPublic: boolean;
}

/** As regras do banco, vistas por dentro. Nunca inclui o conteúdo das tabelas. */
export interface DatabaseSource {
  readonly projectLabel: string;
  readonly tables: readonly DatabaseTable[];
  readonly policies: readonly DatabasePolicy[];
  readonly functions: readonly DatabaseFunction[];
  readonly buckets: readonly StorageBucket[];
}
