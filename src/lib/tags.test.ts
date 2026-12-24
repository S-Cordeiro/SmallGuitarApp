import { describe, expect, it } from "vitest";
import { normalizeTag, normalizeTags } from "./tags";

describe("normalizeTag", () => {
  it("lowercases, trims and collapses spaces", () => {
    expect(normalizeTag("  Open   D ")).toBe("open d");
    expect(normalizeTag("Électrique")).toBe("électrique");
  });

  it("rejects empty or too long tags", () => {
    expect(normalizeTag("   ")).toBeNull();
    expect(normalizeTag("a".repeat(41))).toBeNull();
  });
});

describe("normalizeTags", () => {
  it("removes duplicates ignoring case", () => {
    expect(normalizeTags(["Blues", "blues", "rock", ""])).toEqual(["blues", "rock"]);
  });
});
