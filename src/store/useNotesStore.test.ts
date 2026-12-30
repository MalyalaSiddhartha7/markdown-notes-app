import { beforeEach, describe, expect, it } from "vitest";
import { useNotesStore } from "./useNotesStore";
import type { Note } from "../types/note";

const noteA: Note = {
  id: "a",
  title: "Alpha",
  content: "Original body",
  tags: [],
  isPinned: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const noteB: Note = { ...noteA, id: "b", title: "Beta" };

describe("notes store", () => {
  beforeEach(() => {
    localStorage.clear();
    useNotesStore.setState({ notes: [noteA, noteB], selectedNoteId: noteA.id, theme: "light" });
  });

  it("adds a note and selects it", () => {
    const added: Note = { ...noteA, id: "c", title: "Created" };
    useNotesStore.getState().addNote(added);
    expect(useNotesStore.getState().notes[0]).toEqual(added);
    expect(useNotesStore.getState().selectedNoteId).toBe("c");
  });

  it("updates and deletes notes while repairing selection", () => {
    useNotesStore.getState().updateNote("a", { title: "Edited" });
    expect(useNotesStore.getState().notes[0]?.title).toBe("Edited");
    useNotesStore.getState().deleteNote("a");
    expect(useNotesStore.getState().notes.map((note) => note.id)).toEqual(["b"]);
    expect(useNotesStore.getState().selectedNoteId).toBe("b");
  });

  it("replaces or merges imported notes and persists the selection", () => {
    const imported: Note = { ...noteA, id: "imported", title: "Imported" };
    useNotesStore.getState().importNotes([imported], false);
    expect(useNotesStore.getState().notes.map((note) => note.id)).toEqual(["imported", "a", "b"]);
    useNotesStore.getState().importNotes([imported], true);
    expect(useNotesStore.getState().notes).toEqual([imported]);
    const saved = JSON.parse(localStorage.getItem("sapphireiq-notes-v1") ?? "{}") as { state?: { selectedNoteId?: string } };
    expect(saved.state?.selectedNoteId).toBe("imported");
  });
});
