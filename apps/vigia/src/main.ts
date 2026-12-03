import { connectorsFromEnvironment } from "@leakd/conectores";
import type { MotorDatabase } from "@leakd/dados/motor";
import {
  connectMotorDatabase,
  createAnalysisRecorder,
  createConnectionDesk,
  createConnectionVault,
  createEventLog,
  createMonitorDesk,
  createOwnershipRegistry,
} from "@leakd/dados/motor";
import { createInternetClients } from "@leakd/execucao";
import type { InsideReaderParts } from "@leakd/execucao";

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

/**
 * Para ler os apps por dentro: a chave do cofre abre os acessos guardados e os
 * conectores só leem. Sem a chave, o vigia olha os apps só de fora.
 */
function insideParts(database: MotorDatabase): InsideReaderParts | undefined {
  const vaultKey = process.env.COFRE_CONECTORES_CHAVE;
  if (vaultKey === undefined || vaultKey === "") return undefined;
  return {
    connectors: connectorsFromEnvironment(process.env, "read-only"),
    desk: createConnectionDesk(database, createConnectionVault(vaultKey)),
  };
}

async function main(): Promise<void> {
  const database = connectMotorDatabase(requiredSetting("MOTOR_BANCO_URL"));
  const inside = insideParts(database);
  const report = await runRound({
    desk: createMonitorDesk(database),
    recorder: createAnalysisRecorder(database),
    registry: createOwnershipRegistry(database),
    log: createEventLog({ source: "monitor", database }),
    sendEmail: createResendSender(requiredSetting("RESEND_CHAVE")),
    createClients: createInternetClients,
    ...(inside === undefined ? {} : { inside }),
    siteUrl: requiredSetting("SITE_URL"),
    now: new Date(),
  });
  process.stdout.write(`${JSON.stringify(report)}\n`);
  process.exit(report.isAttentionNeeded ? 1 : 0);
}

await main();
