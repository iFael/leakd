import { expect } from "@playwright/test";

// A caixa de e-mail falsa do Supabase local (Mailpit). Nada aqui sai para a internet.
const MAILBOX_URL = process.env.MAILBOX_URL ?? "http://127.0.0.1:54324";

interface MailboxSearch {
  readonly messages: readonly { readonly ID: string }[];
}

interface MailboxMessage {
  readonly HTML: string;
}

async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`${MAILBOX_URL}${path}`);
  if (!response.ok) {
    throw new Error(`A caixa de e-mail respondeu ${String(response.status)}.`);
  }
  return (await response.json()) as T;
}

async function latestMessageId(email: string): Promise<string | undefined> {
  const query = new URLSearchParams({ query: `to:"${email}"` });
  const search = await readJson<MailboxSearch>(`/api/v1/search?${query.toString()}`);
  return search.messages[0]?.ID;
}

/** Espera chegar um e-mail novo para o endereço e devolve o link do botão de entrar. */
export async function waitForSignInLink(email: string, ignoreMessageId?: string): Promise<string> {
  let messageId: string | undefined;
  await expect
    .poll(async () => {
      messageId = await latestMessageId(email);
      return messageId !== undefined && messageId !== ignoreMessageId;
    })
    .toBe(true);
  const message = await readJson<MailboxMessage>(`/api/v1/message/${String(messageId)}`);
  const link = /href="([^"]+)"/.exec(message.HTML)?.[1];
  if (link === undefined) {
    throw new Error("O e-mail chegou sem o link de entrar.");
  }
  return link.replaceAll("&amp;", "&");
}

/** O último e-mail recebido pelo endereço, para depois esperar um mais novo. */
export async function lastMessageId(email: string): Promise<string | undefined> {
  return latestMessageId(email);
}

/** Um e-mail novo a cada teste, para um teste não enxergar a conta do outro. */
export function newTestEmail(name: string): string {
  return `robo-${name}-${String(Date.now())}@leakd.test`;
}
