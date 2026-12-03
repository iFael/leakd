import type { Check, CheckContext } from "../../check/check";
import type { CheckOutcome } from "../../check/check-outcome";
import { failedWith, notApplicable } from "../../check/check-outcome";
import type { Finding } from "../../finding/finding";
import { createFinding } from "../../finding/finding";
import type { PageCookie } from "../../technology/site-snapshot";
import { describeSessionCookiesFix } from "./session-cookies-guides";
import {
  SESSION_COOKIES_CHECK_ID as CHECK_ID,
  SESSION_COOKIES_PROBLEMS as PROBLEMS,
} from "./session-cookies-problems";

/** Nomes que costumam guardar o login. */
const SESSION_NAME = /sess|sid\b|auth|token|jwt|login|remember/i;

/** As travas dos cookies de login criados na página inicial. */
export const sessionCookiesCheck: Check = {
  id: CHECK_ID,
  title: "Login bem protegido",
  category: "session",
  source: "site",
  references: [
    { source: "owasp-top-10", code: "A07:2021" },
    { source: "owasp-secure-headers", code: "Set-Cookie" },
  ],
  problems: Object.values(PROBLEMS),
  run: (context) => Promise.resolve(checkSessionCookies(context)),
  describeFix: describeSessionCookiesFix,
};

function checkSessionCookies(context: CheckContext): CheckOutcome {
  const sessionCookies = context.site.cookies.filter((cookie) => SESSION_NAME.test(cookie.name));
  if (sessionCookies.length === 0) return notApplicable("feature-not-found");
  const isSecureSite = new URL(context.site.url).protocol === "https:";
  return failedWith(sessionCookies.flatMap((cookie) => findingsFor(cookie, isSecureSite)));
}

function findingsFor(cookie: PageCookie, isSecureSite: boolean): Finding[] {
  const location = cookie.name;
  const findings: Finding[] = [];
  // Num site sem HTTPS a trava Secure nem funcionaria: o problema maior já é a conexão.
  if (isSecureSite && !cookie.isSecure) {
    findings.push(createFinding(CHECK_ID, PROBLEMS.notSecure, { location }));
  }
  if (!cookie.isHttpOnly) {
    findings.push(createFinding(CHECK_ID, PROBLEMS.readableByScripts, { location }));
  }
  if (cookie.sameSite === "none") {
    findings.push(createFinding(CHECK_ID, PROBLEMS.sentToOtherSites, { location }));
  }
  return findings;
}
