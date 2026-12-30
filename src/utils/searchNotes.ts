import type { Note } from "../types/note";
import type { NoteFilter } from "../store/useNotesStore";

export function filterAndSortNotes(notes: Note[], query: string, filter: NoteFilter): Note[] {
  const normalizedQuery = query.trim().toLowerCase();
  return notes
    .filter((note) => {
      if (filter.kind === "pinned" && !note.isPinned) return false;
      if (filter.kind === "tag" && !note.tags.some((tag) => tag.id === filter.tagId)) return false;
      return !normalizedQuery || `${note.title} ${note.content} ${note.tags.map((tag) => tag.name).join(" ")}`.toLowerCase().includes(normalizedQuery);
    })
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt));
}
