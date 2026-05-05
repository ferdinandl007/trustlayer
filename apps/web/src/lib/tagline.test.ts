import { describe, expect, it } from "vitest";
import { tagline } from "./tagline";

describe("tagline", () => {
  it("returns the company tagline", () => {
    expect(tagline()).toBe("The trust layer for AI agents.");
  });
});
