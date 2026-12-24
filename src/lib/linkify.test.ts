import { describe, expect, it } from "vitest";
import { linkify } from "./linkify";

describe("linkify", () => {
  it("returns plain text untouched", () => {
    expect(linkify("travailler le barré")).toEqual([
      { type: "text", value: "travailler le barré" },
    ]);
  });

  it("extracts links and keeps surrounding text", () => {
    expect(linkify("Cours : https://example.com/a, puis gammes")).toEqual([
      { type: "text", value: "Cours : " },
      { type: "link", value: "https://example.com/a" },
      { type: "text", value: ", puis gammes" },
    ]);
  });

  it("handles several links and line breaks", () => {
    const segments = linkify("http://a.com\nhttps://b.com/x?y=1");
    expect(segments.filter((s) => s.type === "link").map((s) => s.value)).toEqual([
      "http://a.com",
      "https://b.com/x?y=1",
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(linkify("")).toEqual([]);
  });
});
