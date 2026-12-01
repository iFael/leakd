// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ExpiredLinkScreen } from "./expired-link-screen";

afterEach(cleanup);

describe("ExpiredLinkScreen", () => {
  it("sends the person back to ask for a new link", () => {
    render(<ExpiredLinkScreen />);

    expect(screen.getByRole("link", { name: "Pedir novo link" }).getAttribute("href")).toBe(
      "/entrar",
    );
  });
});
