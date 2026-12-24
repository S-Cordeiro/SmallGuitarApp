import { describe, expect, it } from "vitest";
import { detectLinkType, normalizeUrl, shortenUrl } from "./links";

describe("detectLinkType", () => {
  it("recognises Songsterr tabs", () => {
    expect(detectLinkType("https://www.songsterr.com/a/wsa/nirvana-tab-s269")).toBe("tab");
    expect(detectLinkType("https://songsterr.com/x")).toBe("tab");
  });

  it("recognises YouTube videos", () => {
    expect(detectLinkType("https://www.youtube.com/watch?v=abc")).toBe("video");
    expect(detectLinkType("https://m.youtube.com/watch?v=abc")).toBe("video");
    expect(detectLinkType("https://youtu.be/abc")).toBe("video");
  });

  it("falls back to other", () => {
    expect(detectLinkType("https://example.com")).toBe("other");
    expect(detectLinkType("https://notyoutube.com")).toBe("other");
    expect(detectLinkType("not a url")).toBe("other");
  });
});

describe("normalizeUrl", () => {
  it("keeps valid http(s) urls", () => {
    expect(normalizeUrl("https://youtu.be/abc")).toBe("https://youtu.be/abc");
    expect(normalizeUrl("  http://example.com/a  ")).toBe("http://example.com/a");
  });

  it("adds https when the scheme is missing", () => {
    expect(normalizeUrl("songsterr.com/a/b")).toBe("https://songsterr.com/a/b");
  });

  it("rejects other schemes and invalid input", () => {
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("ftp://example.com")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeUrl("hello")).toBeNull();
    expect(normalizeUrl(`https://example.com/${"a".repeat(3000)}`)).toBeNull();
  });
});

describe("shortenUrl", () => {
  it("removes the scheme and www", () => {
    expect(shortenUrl("https://www.example.com/")).toBe("example.com");
  });

  it("truncates long addresses", () => {
    expect(shortenUrl("https://example.com/abcdefghij", 12)).toBe("example.com…");
  });
});
