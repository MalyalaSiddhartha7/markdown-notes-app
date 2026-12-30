import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { sampleNotes } from "../data/sampleNotes";
import { filterAndSortNotes } from "../utils/searchNotes";
import type { Note } from "../types/note";

const STORAGE_KEY = "sapphireiq-notes-v1";
type EditableNoteFields = Pick<Note, "title" | "content" | "tags" | "isPinned">;

interface PersistedNotesState {
  notes: Note[];
  selectedNoteId: string | null;
  theme: ThemeMode;
}

export type ThemeMode = "light" | "dark";
export type NoteFilter = { kind: "all" } | { kind: "pinned" } | { kind: "tag"; tagId: string };

export interface NotesStore extends PersistedNotesState {
  addNote: (note: Note) => void;
  updateNote: (id: string, updates: Partial<EditableNoteFields>) => void;
  deleteNote: (id: string) => void;
  importNotes: (notes: Note[], replaceExisting: boolean) => void;
  selectNote: (id: string | null) => void;
  setTheme: (theme: ThemeMode) => void;
}

export const selectFilteredNotes = (query: string, filter: NoteFilter) => (state: NotesStore): Note[] =>
  filterAndSortNotes(state.notes, query, filter);

const storage = createJSONStorage<PersistedNotesState>(() => ({
  getItem: (name) => {
    const saved = localStorage.getItem(name);
    if (!saved) return null;

    try {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const notes = parsed as Note[];
        return JSON.stringify({
          state: { notes, selectedNoteId: notes[0]?.id ?? null },
          version: 1,
        });
      }
    } catch {
      return saved;
    }

    return saved;
  },
  setItem: (name, value) => localStorage.setItem(name, value),
  removeItem: (name) => localStorage.removeItem(name),
}));

export const useNotesStore = create<NotesStore>()(
  persist<NotesStore, [], [], PersistedNotesState>(
    (set) => ({
      notes: sampleNotes,
      selectedNoteId: sampleNotes[0]?.id ?? null,
      theme: "light",
      addNote: (note) => set((state) => ({
        notes: [note, ...state.notes],
        selectedNoteId: note.id,
      })),
      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((note) => note.id === id
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note),
      })),
      deleteNote: (id) => set((state) => {
        const notes = state.notes.filter((note) => note.id !== id);
        return {
          notes,
          selectedNoteId: state.selectedNoteId === id
            ? notes[0]?.id ?? null
            : state.selectedNoteId,
        };
      }),
      importNotes: (importedNotes, replaceExisting) => set((state) => {
        const notes = replaceExisting
          ? importedNotes
          : [...importedNotes, ...state.notes.filter((note) => !importedNotes.some((item) => item.id === note.id))];
        return { notes, selectedNoteId: notes[0]?.id ?? null };
      }),
      selectNote: (id) => set({ selectedNoteId: id }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: STORAGE_KEY,
      storage,
      version: 2,
      partialize: (state) => ({
        notes: state.notes,
        selectedNoteId: state.selectedNoteId,
        theme: state.theme,
      }),
      migrate: (persistedState) => {
        const saved = persistedState as Partial<PersistedNotesState> | null;
        const notes = Array.isArray(saved?.notes) ? saved.notes : sampleNotes;
        const selectedNoteId = saved?.selectedNoteId && notes.some((note) => note.id === saved.selectedNoteId)
          ? saved.selectedNoteId
          : notes[0]?.id ?? null;
        return { notes, selectedNoteId, theme: saved?.theme === "dark" ? "dark" : "light" };
      },
    },
  ),
);
