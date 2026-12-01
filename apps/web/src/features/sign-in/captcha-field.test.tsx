// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CaptchaField } from "./captcha-field";

function fakeTurnstile() {
  return { render: vi.fn().mockReturnValue("widget-1"), reset: vi.fn(), remove: vi.fn() };
}

describe("CaptchaField", () => {
  let turnstile: ReturnType<typeof fakeTurnstile>;

  beforeEach(() => {
    turnstile = fakeTurnstile();
    window.turnstile = turnstile;
  });

  afterEach(() => {
    cleanup();
    delete window.turnstile;
  });

  it("shows the Cloudflare check with the site key and the form field name", async () => {
    render(<CaptchaField resetSignal={1} />);

    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledOnce();
    });
    expect(turnstile.render.mock.calls[0]?.[1]).toMatchObject({
      sitekey: "1x00000000000000000000AA",
      "response-field-name": "captcha",
    });
  });

  it("asks for a fresh answer after each attempt", async () => {
    const { rerender } = render(<CaptchaField resetSignal={1} />);
    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledOnce();
    });

    rerender(<CaptchaField resetSignal={2} />);

    expect(turnstile.reset).toHaveBeenCalledWith("widget-1");
  });

  it("removes the check when the screen closes", async () => {
    const { unmount } = render(<CaptchaField resetSignal={1} />);
    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledOnce();
    });

    unmount();

    expect(turnstile.remove).toHaveBeenCalledWith("widget-1");
  });
});
