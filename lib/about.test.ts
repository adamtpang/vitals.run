import { describe, expect, it } from "vitest";
import { ABOUT_MAX, ABOUT_PROMPT, cleanAbout } from "./about";

describe("cleanAbout", () => {
  it("keeps plain text and collapses whitespace", () => {
    expect(cleanAbout("  I live in Austin.\n\nI work nights.  ")).toBe("I live in Austin. I work nights.");
  });

  it("returns nothing for anything that is not text", () => {
    expect(cleanAbout(undefined)).toBe("");
    expect(cleanAbout(42)).toBe("");
    expect(cleanAbout({ about: "x" })).toBe("");
  });

  it("drops contact details and links", () => {
    const address = ["someone", "example.test"].join("@");
    const cleaned = cleanAbout(`Reach me at ${address} or 512 555 0100 99, see https://example.test/me. I walk at lunch.`);
    expect(cleaned).not.toContain("@");
    expect(cleaned).not.toMatch(/\d{3}\s\d{3}/);
    expect(cleaned).not.toContain("http");
    expect(cleaned).toContain("I walk at lunch.");
  });

  it("caps the length", () => {
    expect(cleanAbout("a".repeat(ABOUT_MAX * 3))).toHaveLength(ABOUT_MAX);
  });

  it("asks the assistant to leave out identifying details", () => {
    expect(ABOUT_PROMPT).toMatch(/Leave out my name/);
  });
});
