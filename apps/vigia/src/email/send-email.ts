import type { Result } from "@leakd/motor";

import type { RenderedEmail } from "./layout";

export interface OutgoingEmail extends RenderedEmail {
  readonly to: string;
  readonly subject: string;
  /** Evita mandar o mesmo e-mail duas vezes se o vigia rodar de novo. */
  readonly idempotencyKey: string;
}

export type SendEmail = (email: OutgoingEmail) => Promise<Result<null>>;

const RESEND_URL = "https://api.resend.com/emails";
const SENDER = "Leakd <avisos@leakd.com.br>";
const SEND_TIME_LIMIT_IN_MS = 15_000;

export const SEND_EMAIL_FAILED = "email-failed";

/** Manda e-mail pelo Resend, com a chave que só pode enviar pelo domínio do Leakd. */
export function createResendSender(apiKey: string, fetchImpl: typeof fetch = fetch): SendEmail {
  return async (email) => {
    try {
      const response = await fetchImpl(RESEND_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": email.idempotencyKey,
        },
        body: JSON.stringify({
          from: SENDER,
          to: [email.to],
          subject: email.subject,
          html: email.html,
          text: email.text,
        }),
        signal: AbortSignal.timeout(SEND_TIME_LIMIT_IN_MS),
      });
      return response.ok
        ? { isSuccess: true, value: null }
        : { isSuccess: false, reason: SEND_EMAIL_FAILED };
    } catch {
      return { isSuccess: false, reason: SEND_EMAIL_FAILED };
    }
  };
}
