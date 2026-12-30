import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Editor } from "./Editor";
import { useNotesStore } from "../store/useNotesStore";
import type { Note } from "../types/note";

const note: Note = { id: "editor-test", title: "Editor test", content: "hello", tags: [], isPinned: false, createdAt: "2026-01-01", updatedAt: "2026-01-01" };

describe("Editor", () => {
  beforeEach(() => {
    useNotesStore.setState({ notes: [note], selectedNoteId: note.id, theme: "light" });
  });

  it("edits note title and content through the accessible controls", async () => {
    render(<Editor onBack={vi.fn()} onExport={vi.fn()} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Note title" }), { target: { value: "Updated title" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Note content in Markdown" }), { target: { value: "updated body" } });
    await waitFor(() => {
      expect(useNotesStore.getState().notes[0]?.title).toBe("Updated title");
      expect(useNotesStore.getState().notes[0]?.content).toBe("updated body");
    }, { timeout: 2000 });
  });

  it("applies toolbar formatting to selected text and exports the note", () => {
    const onExport = vi.fn();
    render(<Editor onBack={vi.fn()} onExport={onExport} />);
    const textarea = screen.getByRole("textbox", { name: "Note content in Markdown" }) as HTMLTextAreaElement;
    textarea.focus();
    textarea.setSelectionRange(0, 5);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(textarea.value).toBe("**hello**");
    fireEvent.click(screen.getByRole("button", { name: "Export note as Markdown" }));
    expect(onExport).toHaveBeenCalledOnce();
  });
});
