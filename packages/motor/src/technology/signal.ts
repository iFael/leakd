import type { SiteSnapshot } from "./site-snapshot";

/** Onde a pista de uma tecnologia aparece. */
export const SIGNAL_SOURCES = [
  "header",
  "cookie",
  "html",
  "resource-url",
  "script",
  "dns-alias",
] as const;

export type SignalSource = (typeof SIGNAL_SOURCES)[number];

/** Uma pista no cabeçalho: o nome tem que existir e, se houver padrão, o valor tem que casar. */
export interface HeaderSignal {
  readonly source: "header";
  readonly name: string;
  readonly pattern?: RegExp;
}

/** Uma pista que casa um padrão com o texto de uma das outras fontes. */
export interface PatternSignal {
  readonly source: Exclude<SignalSource, "header">;
  readonly pattern: RegExp;
}

export type Signal = HeaderSignal | PatternSignal;

/** Diz se a pista aparece no que foi visto do app. */
export function matchesSignal(signal: Signal, snapshot: SiteSnapshot): boolean {
  if (signal.source === "header") return matchesHeader(signal, snapshot);
  return textsFor(signal.source, snapshot).some((text) => signal.pattern.test(text));
}

function matchesHeader(signal: HeaderSignal, snapshot: SiteSnapshot): boolean {
  const value = snapshot.headers[signal.name.toLowerCase()];
  if (value === undefined) return false;
  return signal.pattern === undefined || signal.pattern.test(value);
}

function textsFor(source: PatternSignal["source"], snapshot: SiteSnapshot): readonly string[] {
  switch (source) {
    case "cookie":
      return snapshot.cookies.map((cookie) => cookie.name);
    case "html":
      return [snapshot.html];
    case "resource-url":
      return snapshot.resourceUrls;
    case "script":
      // Scripts escritos dentro da própria página também contam.
      return [snapshot.html, ...snapshot.scripts.map((script) => script.content)];
    case "dns-alias":
      return snapshot.aliases;
  }
}
