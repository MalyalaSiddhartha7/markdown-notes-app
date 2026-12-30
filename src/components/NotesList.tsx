import { FileText, Pin, Plus, Search, X } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { selectFilteredNotes, useNotesStore, type NoteFilter } from "../store/useNotesStore";

interface NotesListProps {
  filter: NoteFilter;
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: () => void;
  onCreate: () => void;
}

function getPreview(content: string) {
  return content.replace(/^#{1,6}\s+/gm, "").replace(/[*_`>#-]/g, "").replace(/\s+/g, " ").trim() || "No additional text";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function highlightMatches(text: string, query: string) {
  const term = query.trim();
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${escaped})`, "gi")).map((part, index) => part.toLowerCase() === term.toLowerCase()
    ? <mark className="search-highlight" key={`${part}-${index}`}>{part}</mark>
    : part);
}

export function NotesList({ filter, query, onQueryChange, onSelect, onCreate }: NotesListProps) {
  const filteredNotes = useNotesStore(useShallow(selectFilteredNotes(query, filter)));
  const activeId = useNotesStore((state) => state.selectedNoteId);
  const selectNote = useNotesStore((state) => state.selectNote);

  return (
    <section className="notes-panel flex min-h-0 min-w-0 flex-col bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100" aria-label="Notes panel">
      <div className="list-header shrink-0">
        <div className="eyebrow">YOUR LIBRARY</div>
        <div className="list-title-row flex items-center justify-between"><h2 className="m-0 font-bold">Notes</h2><button className="icon-button small inline-grid place-items-center rounded-md" onClick={onCreate} aria-label="Create note"><Plus size={17} /></button></div>
        <label className="search-box flex min-w-0 items-center rounded-md"><Search size={16} /><input className="min-w-0 flex-1 bg-transparent" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search notes..." aria-label="Search notes" />{query && <button onClick={() => onQueryChange("")} aria-label="Clear search"><X size={14} /></button>}<kbd>/</kbd></label>
      </div>
      <div className="list-meta"><span>{filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}</span><span className="sort-label">Recently edited <span>⌄</span></span></div>
      <div className="note-cards min-h-0 flex-1 overflow-y-auto">
        {filteredNotes.length ? filteredNotes.map((note) => (
          <button key={note.id} className={`note-card block w-full rounded-lg text-left transition-colors ${activeId === note.id ? "selected" : ""}`} onClick={() => { selectNote(note.id); onSelect(); }}>
            <div className="card-top"><span className="note-date">{formatDate(note.updatedAt)}</span>{note.isPinned && <Pin size={13} className="pin-icon" fill="currentColor" />}</div>
            <h3>{highlightMatches(note.title || "Untitled note", query)}</h3>
            <p>{highlightMatches(getPreview(note.content), query)}</p>
            <div className="card-bottom"><div className="card-tags">{note.tags.slice(0, 2).map((tag) => <span className={`mini-tag dot-${tag.color}`} key={tag.id}><i />{highlightMatches(tag.name, query)}</span>)}</div><span className="word-count">{note.content.trim() ? note.content.trim().split(/\s+/).length : 0} words</span></div>
          </button>
        )) : <div className="empty-state"><span className="empty-icon"><FileText size={20} /></span><strong>No notes found</strong><p>Try a different search or create a note.</p><button onClick={onCreate}><Plus size={15} /> Create a note</button></div>}
      </div>
      <div className="list-footer"><span className="shortcut-dot">⌘</span><span>+ N to create a note</span></div>
    </section>
  );
}
