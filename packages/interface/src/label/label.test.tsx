import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Label } from "./label";

afterEach(cleanup);

describe("Label", () => {
  it("names the field it points to", () => {
    render(
      <>
        <Label htmlFor="email">Seu e-mail</Label>
        <input id="email" />
      </>,
    );
    expect(screen.getByLabelText("Seu e-mail").id).toBe("email");
  });
});
