import { TLSSocket } from "node:tls";

import { describe, expect, it } from "vitest";

import { describeFailure, readCertificateDates } from "./send-request";

function tlsSocketWith(certificate: object | null): unknown {
  const socket: unknown = Object.create(TLSSocket.prototype);
  Object.defineProperty(socket, "getPeerCertificate", { value: () => certificate });
  return socket;
}

function errorWithCode(code: string): Error {
  return Object.assign(new Error("falhou"), { code });
}

const activeSignal = new AbortController().signal;

describe("readCertificateDates", () => {
  it("reads from when to when the certificate of a secure connection is valid", () => {
    const socket = tlsSocketWith({
      valid_from: "Dec  1 12:00:00 2026 GMT",
      valid_to: "Mar  1 12:00:00 2027 GMT",
    });

    expect(readCertificateDates(socket)).toEqual({
      validFrom: "2026-12-01T12:00:00.000Z",
      expiresAt: "2027-03-01T12:00:00.000Z",
    });
  });

  it("has nothing to say about plain connections or unreadable dates", () => {
    expect(readCertificateDates({})).toBeUndefined();
    expect(readCertificateDates(tlsSocketWith({}))).toBeUndefined();
    // Assim o Node responde depois que a conexão segura já foi fechada.
    expect(readCertificateDates(tlsSocketWith(null))).toBeUndefined();
    expect(
      readCertificateDates(tlsSocketWith({ valid_from: "ontem", valid_to: "amanhã" })),
    ).toBeUndefined();
  });
});

describe("describeFailure", () => {
  it("tells an untrusted certificate apart from an app that is down", () => {
    expect(describeFailure(errorWithCode("CERT_HAS_EXPIRED"), activeSignal)).toBe(
      "invalid-certificate",
    );
    expect(describeFailure(errorWithCode("ERR_TLS_CERT_ALTNAME_INVALID"), activeSignal)).toBe(
      "invalid-certificate",
    );
    expect(describeFailure(errorWithCode("ECONNREFUSED"), activeSignal)).toBe("unreachable");
    expect(describeFailure("sem detalhes", activeSignal)).toBe("unreachable");
  });

  it("blames the time limit when the request was cancelled", () => {
    expect(describeFailure(errorWithCode("CERT_HAS_EXPIRED"), AbortSignal.abort())).toBe(
      "time-limit-reached",
    );
  });
});
