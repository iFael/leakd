import { generate } from "selfsigned";

/** Um certificado de teste, emitido na hora para a própria máquina. */
export interface LabCertificate {
  readonly key: string;
  readonly certificate: string;
}

const VALIDITY_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

let issued: Promise<LabCertificate> | undefined;

/**
 * O certificado dos sites de exemplo com HTTPS. É criado uma vez por rodada de
 * testes e nunca fica salvo no repositório.
 */
export function issueLabCertificate(): Promise<LabCertificate> {
  issued ??= createCertificate();
  return issued;
}

async function createCertificate(): Promise<LabCertificate> {
  const now = Date.now();
  const pems = await generate([{ name: "commonName", value: "127.0.0.1" }], {
    keyType: "ec",
    curve: "P-256",
    notBeforeDate: new Date(now - DAY_MS),
    notAfterDate: new Date(now + VALIDITY_DAYS * DAY_MS),
    extensions: [{ name: "subjectAltName", altNames: [{ type: 7, ip: "127.0.0.1" }] }],
  });
  return { key: pems.private, certificate: pems.cert };
}
