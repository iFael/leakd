import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, inconclusive } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { CertificateDates, WebFailure } from "../../web/web-client";
import { describeSecureConnectionFix } from "./secure-connection-guides";
import {
  SECURE_CONNECTION_CHECK_ID as CHECK_ID,
  SECURE_CONNECTION_PROBLEMS as PROBLEMS,
} from "./secure-connection-problems";
import { readHstsMaxAge } from "./read-hsts";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Um ano, o prazo que a OWASP recomenda para o aviso de conexão segura (HSTS). */
export const RECOMMENDED_HSTS_SECONDS = 31_536_000;

/** O aviso de renovação: um sexto da validade, até 14 dias antes de vencer. */
const MAXIMUM_RENEWAL_WINDOW_MS = 14 * DAY_MS;
const RENEWAL_WINDOW_SHARE = 6;

/** Falhas que não dizem nada sobre a conexão segura: a verificação não conclui. */
const INCONCLUSIVE_FAILURES: ReadonlySet<WebFailure> = new Set([
  "time-limit-reached",
  "request-limit-reached",
  "response-too-large",
  "too-many-redirects",
  "blocked-address",
]);

/** Conexão segura: HTTPS, redirecionamento para HTTPS, certificado e o aviso HSTS. */
export const secureConnectionCheck: Check = {
  id: CHECK_ID,
  title: "Conexão segura (HTTPS)",
  category: "connection",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A02:2021" },
    { source: "owasp-secure-headers", code: "Strict-Transport-Security" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) =>
    new URL(context.site.url).protocol === "https:"
      ? checkSecureSite(context)
      : checkPlainSite(context),
  describeFix: describeSecureConnectionFix,
};

/** O site abriu sem HTTPS: confere se existe a versão segura. */
async function checkPlainSite(context: CheckContext): Promise<CheckOutcome> {
  const pageUrl = new URL(context.site.url);
  const secure = await context.web.fetch({ url: withProtocol(pageUrl, "https:") }, context.signal);
  const location = pageUrl.origin;
  if (secure.isSuccess) {
    const isSecureAtEnd = new URL(secure.value.url).protocol === "https:";
    const problem = isSecureAtEnd ? PROBLEMS.noHttpsRedirect : PROBLEMS.noHttps;
    return failedWith([createFinding(CHECK_ID, problem, { location })]);
  }
  if (secure.reason === "invalid-certificate") {
    return failedWith([createFinding(CHECK_ID, PROBLEMS.invalidCertificate, { location })]);
  }
  if (INCONCLUSIVE_FAILURES.has(secure.reason as WebFailure)) {
    return inconclusive("unexpected-response");
  }
  return failedWith([createFinding(CHECK_ID, PROBLEMS.noHttps, { location })]);
}

/** O site abriu com HTTPS: confere o certificado, o aviso HSTS e a versão sem HTTPS. */
async function checkSecureSite(context: CheckContext): Promise<CheckOutcome> {
  const location = new URL(context.site.url).origin;
  const findings: Finding[] = [
    ...checkCertificate(context.site.certificate, location),
    ...checkHsts(context.site.headers["strict-transport-security"], location),
    ...(await checkPlainVersion(context)),
  ];
  return failedWith(findings);
}

function checkCertificate(certificate: CertificateDates | undefined, location: string): Finding[] {
  if (certificate === undefined) return [];
  const validFrom = Date.parse(certificate.validFrom);
  const expiresAt = Date.parse(certificate.expiresAt);
  const renewalWindow = Math.min(
    (expiresAt - validFrom) / RENEWAL_WINDOW_SHARE,
    MAXIMUM_RENEWAL_WINDOW_MS,
  );
  const isExpiringSoon = expiresAt - Date.now() <= renewalWindow;
  return isExpiringSoon
    ? [createFinding(CHECK_ID, PROBLEMS.certificateExpiring, { location })]
    : [];
}

function checkHsts(header: string | undefined, location: string): Finding[] {
  if (header === undefined) return [createFinding(CHECK_ID, PROBLEMS.noHsts, { location })];
  const maxAge = readHstsMaxAge(header);
  if (maxAge === undefined || maxAge < RECOMMENDED_HSTS_SECONDS) {
    return [createFinding(CHECK_ID, PROBLEMS.shortHsts, { location })];
  }
  return [];
}

/** A versão com http precisa levar para a versão segura. Se não existir, tudo certo. */
async function checkPlainVersion(context: CheckContext): Promise<Finding[]> {
  const pageUrl = new URL(context.site.url);
  const plain = await context.web.fetch({ url: withProtocol(pageUrl, "http:") }, context.signal);
  if (!plain.isSuccess) return [];
  const finalUrl = new URL(plain.value.url);
  const isOpenWithoutSecurity = finalUrl.protocol === "http:" && plain.value.status < 400;
  return isOpenWithoutSecurity
    ? [createFinding(CHECK_ID, PROBLEMS.noHttpsRedirect, { location: finalUrl.origin })]
    : [];
}

function withProtocol(url: URL, protocol: "http:" | "https:"): string {
  const changed = new URL(url.href);
  changed.protocol = protocol;
  return changed.href;
}
