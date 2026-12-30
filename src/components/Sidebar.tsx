import { Download, FileText, Hash, Moon, Pin, Plus, Sparkles, Sun, Upload } from "lucide-react";
import { useRef } from "react";
import { useNotesStore } from "../store/useNotesStore";
import type { NoteFilter } from "../store/useNotesStore";

interface SidebarProps {
  filter: NoteFilter;
  onFilterChange: (filter: NoteFilter) => void;
  onCreate: () => void;
  onExportAll: () => void;
  onImportFiles: (files: File[]) => void;
  fileMessage: string;
}

export function Sidebar({ filter, onFilterChange, onCreate, onExportAll, onImportFiles, fileMessage }: SidebarProps) {
  const notes = useNotesStore((state) => state.notes);
  const theme = useNotesStore((state) => state.theme);
  const setTheme = useNotesStore((state) => state.setTheme);
  const fileInput = useRef<HTMLInputElement>(null);
  const tags = Array.from(new Map(notes.flatMap((note) => note.tags).map((tag) => [tag.id, tag])).values());
  const pinnedCount = notes.filter((note) => note.isPinned).length;

  return (
    <aside className="sidebar flex min-h-0 min-w-0 flex-col bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100" aria-label="Sidebar panel">
      <a className="brand flex items-center" href="#notes" aria-label="SapphireIQ Markdown Notes App home">
        <span className="brand-mark"><Sparkles size={19} strokeWidth={2.2} /></span>
        <span className="brand-copy flex min-w-0 flex-col">
          <span>Sapphire<span className="brand-light">IQ</span></span>
          <span className="app-name">Markdown Notes App</span>
        </span>
      </a>

      <button className="create-button flex w-full items-center" onClick={onCreate}>
        <Plus size={17} /> <span>New note</span><kbd>⌘ N</kbd>
      </button>

      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list grid" aria-label="Note filters">
        <button className={`nav-item flex w-full items-center rounded-lg text-left transition-colors ${filter.kind === "all" ? "active" : ""}`} onClick={() => onFilterChange({ kind: "all" })}>
          <FileText size={17} /><span>All notes</span><span className="nav-count">{notes.length}</span>
        </button>
        <button className={`nav-item flex w-full items-center rounded-lg text-left transition-colors ${filter.kind === "pinned" ? "active" : ""}`} onClick={() => onFilterChange({ kind: "pinned" })}>
          <Pin size={17} /><span>Pinned</span><span className="nav-count">{pinnedCount}</span>
        </button>
      </nav>

      <div className="tag-heading"><span className="nav-label">YOUR TAGS</span><Hash size={14} /></div>
      <nav className="nav-list tag-list" aria-label="Tags">
        {tags.length ? tags.map((tag) => (
          <button key={tag.id} className={`nav-item tag-item flex w-full items-center rounded-lg text-left transition-colors ${filter.kind === "tag" && filter.tagId === tag.id ? "active" : ""}`} onClick={() => onFilterChange({ kind: "tag", tagId: tag.id })}>
            <span className={`tag-dot dot-${tag.color}`} /><span>{tag.name}</span>
          </button>
        )) : <p className="empty-tags">Tags you add will show up here.</p>}
      </nav>

      <div className="file-actions grid grid-cols-2 gap-2 px-4 py-3">
        <button className="nav-item flex items-center justify-center gap-2 rounded-lg" onClick={() => fileInput.current?.click()}><Upload size={15} /> Import</button>
        <button className="nav-item flex items-center justify-center gap-2 rounded-lg" onClick={onExportAll}><Download size={15} /> Export all</button>
        <input ref={fileInput} className="sr-only" type="file" accept=".json,.md,.markdown,application/json,text/markdown" multiple aria-label="Import notes files" onChange={(event) => { const files = Array.from(event.target.files ?? []); onImportFiles(files); event.target.value = ""; }} />
      </div>
      {fileMessage && <p className="px-4 text-xs text-slate-500" role="status">{fileMessage}</p>}

      <div className="sidebar-footer">
        <button className="nav-item theme-toggle flex w-full items-center rounded-lg text-left transition-colors" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} aria-pressed={theme === "dark"}>
          {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}<span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
        </button>
        <div className="storage-status"><span className="status-dot" /> Saved in this browser</div>
        <div className="profile"><div className="avatar">M</div><div><strong>My workspace</strong><span>Personal</span></div><span className="profile-menu">···</span></div>
      </div>
    </aside>
  );
}
