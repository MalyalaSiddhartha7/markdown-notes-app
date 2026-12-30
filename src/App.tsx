import { useCallback, useEffect, useState } from "react";
import { Editor } from "./components/Editor";
import { NotesList } from "./components/NotesList";
import { Sidebar } from "./components/Sidebar";
import { useNotesStore, type NoteFilter } from "./store/useNotesStore";
import type { Note } from "./types/note";
import { downloadTextFile, parseMarkdownNote, parseNotesJson, safeFilename, serializeNoteMarkdown, serializeNotesJson } from "./utils/noteFiles";

type MobilePanel = "sidebar" | "notes" | "editor";

function App() {
  const addNote = useNotesStore((state) => state.addNote);
  const importNotes = useNotesStore((state) => state.importNotes);
  const selectedNoteId = useNotesStore((state) => state.selectedNoteId);
  const theme = useNotesStore((state) => state.theme);
  const [filter, setFilter] = useState<NoteFilter>({ kind: "all" });
  const [query, setQuery] = useState("");
  const [mobileView, setMobileView] = useState<MobilePanel>("notes");
  const [fileMessage, setFileMessage] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const createNote = useCallback(() => {
    const now = new Date().toISOString();
    const note: Note = {
      id: crypto.randomUUID(),
      title: "Untitled note",
      content: "",
      tags: [],
      isPinned: false,
      createdAt: now,
      updatedAt: now,
    };
    addNote(note);
    setFilter({ kind: "all" });
    setQuery("");
    setMobileView("editor");
  }, [addNote]);

  const exportAllNotes = useCallback(() => {
    downloadTextFile("markdown-notes.json", serializeNotesJson(useNotesStore.getState().notes), "application/json");
  }, []);

  const exportSelectedNote = useCallback(() => {
    const state = useNotesStore.getState();
    const note = state.notes.find((item) => item.id === state.selectedNoteId);
    if (note) downloadTextFile(`${safeFilename(note.title)}.md`, serializeNoteMarkdown(note), "text/markdown;charset=utf-8");
  }, []);

  const handleImportFiles = useCallback(async (files: File[]) => {
    if (!files.length) return;
    try {
      const imported: Note[] = [];
      let hasJson = false;
      for (const file of files) {
        const source = await file.text();
        if (/\.json$/i.test(file.name)) {
          imported.push(...parseNotesJson(source));
          hasJson = true;
        } else if (/\.(md|markdown)$/i.test(file.name)) {
          imported.push(parseMarkdownNote(source, file.name));
        } else {
          throw new Error(`Unsupported file: ${file.name}`);
        }
      }
      if (hasJson && useNotesStore.getState().notes.length && !window.confirm("Importing a JSON backup replaces the current notes. Continue?")) return;
      importNotes(imported, hasJson);
      setFilter({ kind: "all" });
      setQuery("");
      setMobileView("notes");
      setFileMessage(`Imported ${imported.length} note${imported.length === 1 ? "" : "s"}.`);
    } catch (error) {
      setFileMessage(error instanceof Error ? error.message : "Could not import these files.");
    }
  }, [importNotes]);

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      const target = event.target;
      const isTyping = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "n") {
        event.preventDefault();
        createNote();
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        exportSelectedNote();
      } else if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "e") {
        event.preventDefault();
        exportAllNotes();
      } else if (event.key === "/" && !isTyping) {
        event.preventDefault();
        document.querySelector<HTMLInputElement>(".search-box input")?.focus();
      } else if (event.key === "Escape" && mobileView === "editor") {
        setMobileView("notes");
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [createNote, exportAllNotes, exportSelectedNote, mobileView]);

  return (
    <main className={`app-shell mobile-view-${mobileView} grid min-h-0 min-w-0 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100`}>
      <nav className="mobile-panel-nav flex min-w-0 items-center justify-between" aria-label="Phone panel navigation">
        <strong className="mobile-app-name truncate font-semibold">Markdown Notes App</strong>
        <div className="mobile-panel-links flex items-center gap-1">
          {(["sidebar", "notes", "editor"] as const).map((panel) => (
            <button
              key={panel}
              className={`mobile-panel-link rounded-md px-2 py-2 text-xs font-medium transition-colors ${mobileView === panel ? "is-active" : ""}`}
              onClick={() => setMobileView(panel)}
              aria-current={mobileView === panel ? "page" : undefined}
            >
              {panel === "sidebar" ? "Menu" : panel === "notes" ? "Notes" : "Editor"}
            </button>
          ))}
        </div>
      </nav>
      <Sidebar
        filter={filter}
        onFilterChange={(nextFilter) => {
          setFilter(nextFilter);
          setMobileView("notes");
        }}
        onCreate={createNote}
        onExportAll={exportAllNotes}
        onImportFiles={handleImportFiles}
        fileMessage={fileMessage}
      />
      <NotesList
        filter={filter}
        query={query}
        onQueryChange={setQuery}
        onSelect={() => setMobileView("editor")}
        onCreate={createNote}
      />
      <Editor key={selectedNoteId ?? "empty"} onBack={() => setMobileView("notes")} onExport={exportSelectedNote} />
    </main>
  );
}

export default App;
