import { describe, expect, it } from "vitest";

import { describeSendError, readCaptcha, readEmail, SIGN_IN_ERRORS } from "./sign-in-state";

function formWith(email: string): FormData {
  const formData = new FormData();
  formData.set("email", email);
  return formData;
}

describe("readEmail", () => {
  it("cleans spaces and capital letters", () => {
    expect(readEmail(formWith("  Voce@Exemplo.com "))).toBe("voce@exemplo.com");
  });

  it.each(["", "voce", "voce@", "@exemplo.com"])("rejects %j", (email) => {
    expect(readEmail(formWith(email))).toBeNull();
  });

  it("rejects a form without the field", () => {
    expect(readEmail(new FormData())).toBeNull();
  });
});

describe("describeSendError", () => {
  it("points to the inbox when an e-mail was just sent", () => {
    expect(describeSendError("over_email_send_rate_limit")).toBe(SIGN_IN_ERRORS.recentlySent);
  });

  it("asks to try again when the robot check fails", () => {
    expect(describeSendError("captcha_failed")).toBe(SIGN_IN_ERRORS.robotCheck);
  });

  it("asks to wait after too many requests", () => {
    expect(describeSendError("over_request_rate_limit")).toBe(SIGN_IN_ERRORS.tooManyAttempts);
  });

  it("says to try again for anything else", () => {
    expect(describeSendError(undefined)).toBe(SIGN_IN_ERRORS.unavailable);
  });
});

describe("readCaptcha", () => {
  it("reads the anti-robot answer sent with the form", () => {
    const formData = new FormData();
    formData.set("captcha", "resposta");

    expect(readCaptcha(formData)).toBe("resposta");
  });

  it("returns nothing when the answer is missing or empty", () => {
    const formData = new FormData();
    expect(readCaptcha(formData)).toBeUndefined();

    formData.set("captcha", "");
    expect(readCaptcha(formData)).toBeUndefined();
  });
});
