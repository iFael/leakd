import { createPlatformHttp, readJson } from "@leakd/conectores";
import type { PlatformHttp } from "@leakd/conectores";
import type { AdvisoryClient, PackageAdvisory, PackageVersion, Severity } from "@leakd/motor";

const OSV = "https://api.osv.dev";
/** O OSV aceita até 1.000 perguntas por vez. */
const BATCH_SIZE = 1000;
/** Quantas falhas têm a gravidade conferida, uma a uma; as demais contam como "média". */
const MAXIMUM_DETAILED = 60;
const DETAIL_CONCURRENCY = 6;

/** A gravidade que o GitHub (GHSA) dá a cada falha, na escala do Leakd. */
const GHSA_SEVERITIES: Readonly<Record<string, Severity>> = {
  CRITICAL: "critical",
  HIGH: "high",
  MODERATE: "medium",
  LOW: "low",
};

type Result<Value> = { isSuccess: true; value: Value } | { isSuccess: false; reason: string };

/**
 * A base pública de falhas conhecidas (OSV, do Google, grátis). Só o nome e a versão das
 * bibliotecas saem daqui, nunca o código do app.
 */
export function createOsvAdvisories(fetchPage: typeof fetch = fetch): AdvisoryClient {
  const http = createPlatformHttp(
    { allowedOrigins: [OSV], maximumBytes: 10 * 1024 * 1024, timeLimitMs: 30_000 },
    fetchPage,
  );
  return {
    findAdvisories: async (packages, signal) => {
      const found = await queryAll(http, packages, signal);
      if (!found.isSuccess) return found;
      const severities = await readSeverities(http, found.value, signal);
      return {
        isSuccess: true,
        value: found.value.map(({ item, ids }) => toAdvisory(item, ids, severities)),
      };
    },
  };
}

interface VulnerablePackage {
  readonly item: PackageVersion;
  readonly ids: readonly string[];
}

async function queryAll(
  http: PlatformHttp,
  packages: readonly PackageVersion[],
  signal: AbortSignal,
): Promise<Result<VulnerablePackage[]>> {
  const vulnerable: VulnerablePackage[] = [];
  for (let start = 0; start < packages.length; start += BATCH_SIZE) {
    const batch = packages.slice(start, start + BATCH_SIZE);
    const answer = await http(
      {
        url: `${OSV}/v1/querybatch`,
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          queries: batch.map(({ ecosystem, name, version }) => ({
            package: { ecosystem, name },
            version,
          })),
        }),
      },
      signal,
    );
    if (!answer.isSuccess || answer.value.status !== 200)
      return { isSuccess: false, reason: "osv" };
    vulnerable.push(...readBatch(readJson(answer.value), batch));
  }
  return { isSuccess: true, value: vulnerable };
}

function readBatch(body: unknown, batch: readonly PackageVersion[]): VulnerablePackage[] {
  const results = field(body, "results");
  if (!Array.isArray(results)) return [];
  return batch.flatMap((item, index) => {
    const vulns: unknown = field(results[index], "vulns");
    const ids = Array.isArray(vulns)
      ? vulns.flatMap((vuln) => {
          const id = field(vuln, "id");
          return typeof id === "string" && /^[A-Za-z0-9.:_-]{1,80}$/.test(id) ? [id] : [];
        })
      : [];
    return ids.length === 0 ? [] : [{ item, ids }];
  });
}

/** Confere a gravidade das primeiras falhas. Uma consulta que falha não derruba as outras. */
async function readSeverities(
  http: PlatformHttp,
  vulnerable: readonly VulnerablePackage[],
  signal: AbortSignal,
): Promise<ReadonlyMap<string, Severity>> {
  // As do GitHub (GHSA) trazem a gravidade pronta: essas são conferidas primeiro.
  const ids = [...new Set(vulnerable.flatMap((entry) => entry.ids))]
    .sort((a, b) => Number(b.startsWith("GHSA-")) - Number(a.startsWith("GHSA-")))
    .slice(0, MAXIMUM_DETAILED);
  const severities = new Map<string, Severity>();
  for (let start = 0; start < ids.length; start += DETAIL_CONCURRENCY) {
    const group = ids.slice(start, start + DETAIL_CONCURRENCY);
    const answers = await Promise.all(
      group.map((id) => http({ url: `${OSV}/v1/vulns/${encodeURIComponent(id)}` }, signal)),
    );
    answers.forEach((answer, index) => {
      const id = group[index];
      if (id === undefined || !answer.isSuccess || answer.value.status !== 200) return;
      const level = field(field(readJson(answer.value), "database_specific"), "severity");
      const severity = typeof level === "string" ? GHSA_SEVERITIES[level] : undefined;
      if (severity !== undefined) severities.set(id, severity);
    });
  }
  return severities;
}

const ORDER: readonly Severity[] = ["critical", "high", "medium", "low"];

function toAdvisory(
  item: PackageVersion,
  ids: readonly string[],
  severities: ReadonlyMap<string, Severity>,
): PackageAdvisory {
  const known = ids.flatMap((id) => {
    const severity = severities.get(id);
    return severity === undefined ? [] : [severity];
  });
  const worst = ORDER.find((level) => known.includes(level)) ?? "medium";
  return { package: item, advisoryIds: ids, severity: worst };
}

function field(value: unknown, name: string): unknown {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)[name]
    : undefined;
}
