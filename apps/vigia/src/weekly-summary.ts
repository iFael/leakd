import type { MonitorDeps } from "./check-app";
import { renderEmail } from "./email/layout";
import { weeklySummaryEmail } from "./email/messages";

const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

/** O resumo sai às segundas-feiras, no horário de Brasília. */
export function isSummaryDay(now: Date): boolean {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: BRAZIL_TIME_ZONE,
    weekday: "short",
  }).format(now);
  return weekday === "Mon";
}

/** Manda o resumo semanal para quem pediu. Devolve quantos foram enviados. */
export async function sendWeeklySummaries(deps: MonitorDeps): Promise<number> {
  if (!isSummaryDay(deps.now)) return 0;
  const recipients = await deps.desk.listSummaryRecipients();
  if (!recipients.isSuccess) {
    await deps.log.record({ level: "error", event: "weekly-summary.failed", outcome: "database" });
    return 0;
  }
  const day = deps.now.toISOString().slice(0, 10);
  let sentCount = 0;
  for (const recipient of recipients.value) {
    const email = weeklySummaryEmail(
      recipient.displayName,
      recipient.apps,
      `${deps.siteUrl}/meus-apps`,
    );
    const sent = await deps.sendEmail({
      to: recipient.email,
      subject: email.subject,
      ...renderEmail(email.content),
      idempotencyKey: `weekly-summary-${recipient.ownerId}-${day}`,
    });
    if (sent.isSuccess) {
      sentCount += 1;
      await deps.desk.markSummarySent(recipient.ownerId);
    } else {
      await deps.log.record({ level: "error", event: "weekly-summary.failed", outcome: "email" });
    }
  }
  return sentCount;
}
