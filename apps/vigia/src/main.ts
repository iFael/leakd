import { createOwnershipRegistry } from "@leakd/dados/motor";
import {
  connectMotorDatabase,
  createAnalysisRecorder,
  createEventLog,
  createMonitorDesk,
} from "@leakd/dados/motor";
import { createInternetClients } from "@leakd/execucao";

import { createResendSender } from "./email/send-email";
import { runRound } from "./run-round";

/**
 * O vigia semanal. Roda todo dia na tarefa "vigilancia" do GitHub. O registro da
 * tarefa é público: só aparecem contagens, nunca endereço, nome ou e-mail.
 */
function requiredSetting(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Falta a configuração ${name}.`);
  }
  return value;
}

async function main(): Promise<void> {
  const database = connectMotorDatabase(requiredSetting("MOTOR_BANCO_URL"));
  const report = await runRound({
    desk: createMonitorDesk(database),
    recorder: createAnalysisRecorder(database),
    registry: createOwnershipRegistry(database),
    log: createEventLog({ source: "monitor", database }),
    sendEmail: createResendSender(requiredSetting("RESEND_CHAVE")),
    createClients: createInternetClients,
    siteUrl: requiredSetting("SITE_URL"),
    now: new Date(),
  });
  process.stdout.write(`${JSON.stringify(report)}\n`);
  process.exit(report.isAttentionNeeded ? 1 : 0);
}

await main();
