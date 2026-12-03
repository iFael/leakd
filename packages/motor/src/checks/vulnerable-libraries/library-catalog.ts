/** Uma biblioteca de site com falha pública conhecida em versões antigas. */
export interface KnownLibrary {
  readonly name: string;
  /** Onde a versão aparece: no endereço do arquivo e no comentário do começo do arquivo. */
  readonly versionPatterns: readonly RegExp[];
  /** A primeira versão sem a falha. Versões abaixo dela são apontadas. */
  readonly fixedIn: string;
  /** Só versões a partir desta (quando a falha vale para uma linha da biblioteca). */
  readonly affectedFrom?: string;
  /** O registro público da falha (CVE). */
  readonly advisory: string;
}

const VERSION = String.raw`(\d{1,3}\.\d{1,3}\.\d{1,3})`;

function inAddress(name: string): RegExp {
  return new RegExp(String.raw`(?:^|[/@])${name}(?:[-.@/]|\.js/)v?${VERSION}`, "i");
}

/**
 * As bibliotecas conferidas. Cada entrada vem de um registro público de falha
 * (CVE). Biblioteca nova entra aqui, sem mexer na verificação.
 */
export const LIBRARY_CATALOG: readonly KnownLibrary[] = [
  {
    name: "jQuery",
    versionPatterns: [inAddress("jquery"), new RegExp(String.raw`/\*!\s{0,4}jQuery v${VERSION}`)],
    fixedIn: "3.5.0",
    advisory: "CVE-2020-11022",
  },
  {
    name: "jQuery UI",
    versionPatterns: [
      inAddress("jquery-ui"),
      inAddress("jqueryui"),
      new RegExp(String.raw`/\*!\s{0,4}jQuery UI - v${VERSION}`),
    ],
    fixedIn: "1.13.2",
    advisory: "CVE-2022-31160",
  },
  {
    name: "Bootstrap",
    versionPatterns: [
      inAddress("bootstrap"),
      new RegExp(String.raw`/\*!?\s{0,4}\*?\s{0,4}Bootstrap v${VERSION}`),
    ],
    fixedIn: "3.4.1",
    advisory: "CVE-2019-8331",
  },
  {
    name: "Bootstrap",
    versionPatterns: [
      inAddress("bootstrap"),
      new RegExp(String.raw`/\*!?\s{0,4}\*?\s{0,4}Bootstrap v${VERSION}`),
    ],
    affectedFrom: "4.0.0",
    fixedIn: "4.3.1",
    advisory: "CVE-2019-8331",
  },
  {
    name: "AngularJS",
    versionPatterns: [inAddress("angular"), new RegExp(String.raw`@license AngularJS v${VERSION}`)],
    affectedFrom: "1.0.0",
    fixedIn: "1.8.0",
    advisory: "CVE-2020-7676",
  },
  {
    name: "Lodash",
    versionPatterns: [inAddress("lodash")],
    fixedIn: "4.17.21",
    advisory: "CVE-2021-23337",
  },
  {
    name: "Moment.js",
    versionPatterns: [
      inAddress("moment"),
      new RegExp(String.raw`//! moment\.js\s{0,4}\n//! version : ${VERSION}`),
    ],
    fixedIn: "2.29.4",
    advisory: "CVE-2022-31129",
  },
  {
    name: "Handlebars",
    versionPatterns: [
      inAddress("handlebars"),
      new RegExp(String.raw`@license handlebars v${VERSION}`, "i"),
    ],
    fixedIn: "4.7.7",
    advisory: "CVE-2021-23369",
  },
];
