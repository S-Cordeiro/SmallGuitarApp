import { describe, expect, it } from "vitest";
import { parseSongInput } from "./song-input";

function form(fields: [string, string][]): FormData {
  const data = new FormData();
  for (const [name, value] of fields) data.append(name, value);
  return data;
}

describe("parseSongInput", () => {
  it("accepts a title alone", () => {
    expect(parseSongInput(form([["title", "  Wonderwall "]]))).toEqual({
      ok: true,
      value: { title: "Wonderwall", artist: null, links: [], tags: [] },
    });
  });

  it("requires a title", () => {
    expect(parseSongInput(form([["title", "   "]])).ok).toBe(false);
    expect(parseSongInput(form([])).ok).toBe(false);
  });

  it("cleans links and tags", () => {
    const result = parseSongInput(
      form([
        ["title", "Blackbird"],
        ["artist", "The Beatles"],
        ["link", "youtu.be/abc"],
        ["link", ""],
        ["link", "https://youtu.be/abc"],
        ["tag", "Acoustique"],
        ["tag", "acoustique"],
      ]),
    );
    expect(result).toEqual({
      ok: true,
      value: {
        title: "Blackbird",
        artist: "The Beatles",
        links: ["https://youtu.be/abc"],
        tags: ["acoustique"],
      },
    });
  });

  it("rejects invalid links", () => {
    const result = parseSongInput(
      form([
        ["title", "x"],
        ["link", "javascript:alert(1)"],
      ]),
    );
    expect(result.ok).toBe(false);
  });

  it("rejects too long titles", () => {
    expect(parseSongInput(form([["title", "a".repeat(201)]])).ok).toBe(false);
  });
});
