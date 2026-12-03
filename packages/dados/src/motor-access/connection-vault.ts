import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * O cofre dos acessos às plataformas. O acesso de uma conta ligada só entra no banco
 * embaralhado (AES-256-GCM), com uma chave que fica fora do banco, no servidor. Quem
 * copiar o banco leva só texto embaralhado.
 */
export interface ConnectionVault {
  seal(access: string, binding: VaultBinding): string;
  /** Devolve o acesso aberto, ou nada se o texto foi mexido ou é de outra conta ligada. */
  open(sealed: string, binding: VaultBinding): string | undefined;
}

/**
 * A quem o acesso pertence. Entra na conta do embaralhamento: o mesmo texto copiado
 * para a linha de outra pessoa ou de outra conta não abre.
 */
export interface VaultBinding {
  readonly ownerId: string;
  readonly platform: string;
  readonly externalAccountId: string;
}

const VERSION = "v1";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const SEALED_FORMAT = /^v1:([A-Za-z0-9+/]+={0,2})$/;

/** A chave vem em base64 (32 bytes sorteados), na variável de ambiente do servidor. */
export function createConnectionVault(keyInBase64: string): ConnectionVault {
  const key = Buffer.from(keyInBase64.trim(), "base64");
  if (key.length !== KEY_BYTES) {
    throw new Error("A chave do cofre precisa ter 32 bytes em base64.");
  }
  return {
    seal: (access, binding) => seal(key, access, binding),
    open: (sealed, binding) => open(key, sealed, binding),
  };
}

function seal(key: Buffer, access: string, binding: VaultBinding): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(describeBinding(binding));
  const encrypted = Buffer.concat([cipher.update(access, "utf8"), cipher.final()]);
  const packed = Buffer.concat([iv, encrypted, cipher.getAuthTag()]);
  return `${VERSION}:${packed.toString("base64")}`;
}

function open(key: Buffer, sealed: string, binding: VaultBinding): string | undefined {
  const match = SEALED_FORMAT.exec(sealed);
  if (match?.[1] === undefined) return undefined;
  const packed = Buffer.from(match[1], "base64");
  if (packed.length <= IV_BYTES + TAG_BYTES) return undefined;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, packed.subarray(0, IV_BYTES));
    decipher.setAAD(describeBinding(binding));
    decipher.setAuthTag(packed.subarray(packed.length - TAG_BYTES));
    const encrypted = packed.subarray(IV_BYTES, packed.length - TAG_BYTES);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
  } catch {
    // Chave errada, texto mexido ou de outra conta: o cofre não abre.
    return undefined;
  }
}

function describeBinding({ ownerId, platform, externalAccountId }: VaultBinding): Buffer {
  return Buffer.from(JSON.stringify(["leakd-connection", ownerId, platform, externalAccountId]));
}
