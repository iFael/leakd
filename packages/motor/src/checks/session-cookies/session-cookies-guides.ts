import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { SESSION_COOKIES_PROBLEMS as PROBLEMS } from "./session-cookies-problems";

const SAFE_COOKIE = "Set-Cookie: sessao=...; Path=/; Secure; HttpOnly; SameSite=Lax";

function cookieGuide(lock: string, why: string): (finding: Finding) => FixGuide {
  return (finding) => {
    const name = finding.location ?? "de login";
    return {
      explanation: `O cookie ${name} guarda o login de quem usa o app. ${why}`,
      aiInstruction: askAssistant(
        `No meu app, o cookie de login "${name}" é criado sem a trava ${lock}. Configure esse cookie com Secure, HttpOnly e SameSite=Lax (ou Strict) onde ele é criado.`,
      ),
      manualIntroduction:
        "Onde o app cria o cookie de login, ligue as três travas. O cabeçalho final deve ficar assim:",
      manualCode: SAFE_COOKIE,
      fixedConfirmation: `O cookie ${name} aparece com Secure, HttpOnly e SameSite.`,
    };
  };
}

const GUIDES: GuideBook = {
  [PROBLEMS.notSecure.id]: cookieGuide(
    "Secure",
    "Sem a trava Secure, ele pode ser enviado por uma conexão sem proteção, e quem estiver na mesma rede (como um Wi-Fi público) consegue copiar e entrar na conta da pessoa.",
  ),
  [PROBLEMS.readableByScripts.id]: cookieGuide(
    "HttpOnly",
    "Sem a trava HttpOnly, qualquer script que rode na página consegue ler o cookie. Se um script malicioso entrar no site, ele leva o login das pessoas.",
  ),
  [PROBLEMS.sentToOtherSites.id]: cookieGuide(
    "SameSite=Lax",
    "Com SameSite=None, o navegador manda o cookie mesmo quando o pedido vem de outro site. Isso deixa um site malicioso fazer ações no seu app em nome de quem está logado.",
  ),
};

export function describeSessionCookiesFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
