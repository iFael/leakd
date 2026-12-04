import type { AdvisoryClient } from "../advisory/advisory-client";
import type { BrowserClient } from "../browser/browser-client";
import type { DnsClient } from "../dns/dns-client";
import type { CheckProblem, Finding } from "../finding/finding";
import type { FixGuide } from "../guide/fix-guide";
import type { InsideSourceKind, InsideSources } from "../inside/inside-sources";
import type { DetectedTechnology } from "../technology/detect-technologies";
import type { SiteSnapshot } from "../technology/site-snapshot";
import type { WebClient } from "../web/web-client";
import type { CheckOutcome } from "./check-outcome";

/** O que está sendo analisado: o endereço público do app, já validado. */
export interface Target {
  readonly url: string;
}

/** Os grupos de verificação, na ordem em que aparecem para a pessoa. */
export const CHECK_CATEGORIES = [
  "connection",
  "secrets",
  "exposure",
  "database",
  "browser-protection",
  "session",
  "domain",
  "dependencies",
  "privacy",
] as const;

export type CheckCategory = (typeof CHECK_CATEGORIES)[number];

/** As fontes em que uma verificação se apoia. */
export const REFERENCE_SOURCES = ["owasp-top-10", "owasp-secure-headers", "lgpd", "anpd"] as const;

export type ReferenceSource = (typeof REFERENCE_SOURCES)[number];

/**
 * De onde a verificação olha o app: de fora, pela página, como um visitante (`site`),
 * ou por dentro, pelo que um conector leu (código, hospedagem ou banco).
 */
export type CheckSource = "site" | InsideSourceKind;

/** Uma regra real que justifica a verificação, como "A05:2021" ou "art. 46". */
export interface CheckReference {
  readonly source: ReferenceSource;
  readonly code: string;
}

/** Tudo o que uma verificação recebe para rodar. */
export interface CheckContext {
  readonly target: Target;
  /** A página do app já visitada, para as verificações não pedirem a mesma coisa de novo. */
  readonly site: SiteSnapshot;
  /** As tecnologias encontradas no app. */
  readonly technologies: readonly DetectedTechnology[];
  /** A única porta do motor para a internet, com as travas de segurança. */
  readonly web: WebClient;
  /** A porta para o DNS, para conferir domínio, e-mail e subdomínios. */
  readonly dns: DnsClient;
  /** O que os conectores leram por dentro. Vazio quando nenhuma plataforma está ligada. */
  readonly inside: InsideSources;
  /** A base pública de falhas conhecidas das bibliotecas (OSV). */
  readonly advisories: AdvisoryClient;
  /** Um navegador de verdade, com as mesmas travas, para telas que só aparecem com o JavaScript do app. */
  readonly browser: BrowserClient;
  /** Avisa que o tempo da verificação acabou e ela deve parar. */
  readonly signal: AbortSignal;
}

/**
 * Uma verificação de segurança. Todas seguem este formato: dizem em que regra
 * se apoiam, rodam só com o que recebem e explicam como resolver o que acharem.
 */
export interface Check {
  readonly id: string;
  readonly title: string;
  readonly category: CheckCategory;
  /** Uma verificação por dentro só roda quando a plataforma dela está ligada. */
  readonly source: CheckSource;
  readonly references: readonly CheckReference[];
  /** Todos os problemas que a verificação sabe apontar, cada um com o seu guia. */
  readonly problems: readonly CheckProblem[];
  run(context: CheckContext): Promise<CheckOutcome>;
  describeFix(finding: Finding): FixGuide;
}
