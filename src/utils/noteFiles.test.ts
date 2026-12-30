import { describe, expect, it } from "vitest";
import { parseMarkdownNote, parseNotesJson, safeFilename, serializeNoteMarkdown, serializeNotesJson } from "./noteFiles";
import type { Note } from "../types/note";

const note: Note = { id: "one", title: "First Note", content: "Body text", tags: [], isPinned: true, createdAt: "2026-01-01", updatedAt: "2026-01-02" };

describe("note file formats", () => {
  it("round-trips a JSON backup and rejects invalid data", () => {
    expect(parseNotesJson(serializeNotesJson([note]))).toEqual([note]);
    expect(() => parseNotesJson('{"notes":[{"title":"broken"}]}')).toThrow(/valid Markdown Notes App notes/);
  });

  it("exports a note as Markdown and imports a Markdown file", () => {
    expect(serializeNoteMarkdown(note)).toBe("# First Note\n\nBody text\n");
    const imported = parseMarkdownNote("# Imported title\n\nSome *markdown*.", "fallback.md");
    expect(imported.title).toBe("Imported title");
    expect(imported.content).toContain("Some *markdown*.");
    expect(safeFilename(" A title! ")).toBe("a-title");
  });
});
