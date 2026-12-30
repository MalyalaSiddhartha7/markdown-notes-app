import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { sampleNotes } from "./data/sampleNotes";
import { useNotesStore } from "./store/useNotesStore";

describe("app file and keyboard workflows", () => {
  beforeEach(() => {
    useNotesStore.setState({ notes: sampleNotes, selectedNoteId: sampleNotes[0]?.id ?? null, theme: "light" });
    vi.stubGlobal("confirm", vi.fn(() => true));
  });

  it("imports Markdown files and supports the create-note shortcut", async () => {
    render(<App />);
    const file = new File(["# Imported from file\n\nMarkdown body"], "imported.md", { type: "text/markdown" });
    Object.defineProperty(file, "text", { value: async () => "# Imported from file\n\nMarkdown body" });
    fireEvent.change(screen.getByLabelText("Import notes files"), { target: { files: [file] } });
    await waitFor(() => expect(useNotesStore.getState().notes.some((note) => note.title === "Imported from file")).toBe(true));
    expect(screen.getByRole("status")).toHaveTextContent("Imported 1 note.");

    fireEvent.keyDown(window, { key: "n", ctrlKey: true });
    expect(useNotesStore.getState().notes[0]?.title).toBe("Untitled note");
  });

  it("imports a JSON backup as a replacement after confirmation", async () => {
    render(<App />);
    const backupNote = { id: "backup", title: "Backup note", content: "Restored", tags: [], isPinned: false, createdAt: "2026-01-01", updatedAt: "2026-01-01" };
    const file = new File([JSON.stringify({ format: "sapphireiq-notes", version: 1, notes: [backupNote] })], "backup.json", { type: "application/json" });
    Object.defineProperty(file, "text", { value: async () => JSON.stringify({ format: "sapphireiq-notes", version: 1, notes: [backupNote] }) });
    fireEvent.change(screen.getByLabelText("Import notes files"), { target: { files: [file] } });
    await waitFor(() => expect(useNotesStore.getState().notes).toEqual([backupNote]));
    expect(window.confirm).toHaveBeenCalledOnce();
  });
});
