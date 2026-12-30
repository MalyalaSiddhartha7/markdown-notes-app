import { describe, expect, it } from "vitest";
import { filterAndSortNotes } from "./searchNotes";
import type { Note } from "../types/note";

const notes: Note[] = [
  { id: "unpinned", title: "Other", content: "Contains needle", tags: [], isPinned: false, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "pinned", title: "Needle note", content: "Body", tags: [{ id: "t", name: "needle-tag", color: "blue" }], isPinned: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
];

describe("filterAndSortNotes", () => {
  it.each(["needle note", "needle", "needle-tag"])("searches title, content, and tags for %s", (query) => {
    expect(filterAndSortNotes(notes, query, { kind: "all" }).map((note) => note.id)).toContain("pinned");
  });

  it("filters pinned notes and sorts pinned notes first", () => {
    expect(filterAndSortNotes(notes, "", { kind: "pinned" }).map((note) => note.id)).toEqual(["pinned"]);
    expect(filterAndSortNotes(notes, "", { kind: "all" })[0]?.id).toBe("pinned");
  });
});
