import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  Bold,
  Check,
  ChevronDown,
  Code2,
  Download,
  Eye,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  MoreHorizontal,
  Pin,
  Quote,
  Save,
  Strikethrough,
  Table2,
  Trash2,
  Underline,
} from "lucide-react";
import { useDebounce } from "../hooks/useDebounce";
import { useNotesStore } from "../store/useNotesStore";
import { insertTemplate, prefixSelectedLines, wrapSelection, type TextReplacement } from "../utils/markdownFormatting";

interface EditorProps {
  onBack: () => void;
  onExport: () => void;
}

const TABLE_TEMPLATE = "| Column 1 | Column 2 |\n| --- | --- |\n| Cell 1 | Cell 2 |";
const MarkdownPreview = lazy(() => import("./MarkdownPreview").then((module) => ({ default: module.MarkdownPreview })));

export function Editor({ onBack, onExport }: EditorProps) {
  const selectedNoteId = useNotesStore((state) => state.selectedNoteId);
  const note = useNotesStore((state) => state.notes.find((item) => item.id === selectedNoteId) ?? null);
  const updateNote = useNotesStore((state) => state.updateNote);
  const deleteNote = useNotesStore((state) => state.deleteNote);
  const [preview, setPreview] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [draftTitle, setDraftTitle] = useState(note?.title ?? "");
  const [draftContent, setDraftContent] = useState(note?.content ?? "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const initialNoteRef = useRef(note);
  const latestDraftRef = useRef({ title: draftTitle, content: draftContent });
  const debouncedTitle = useDebounce(draftTitle, 500);
  const debouncedContent = useDebounce(draftContent, 500);

  useEffect(() => {
    if (!note) return;
    const updates: { title?: string; content?: string } = {};
    if (debouncedTitle !== note.title) updates.title = debouncedTitle;
    if (debouncedContent !== note.content) updates.content = debouncedContent;
    if (Object.keys(updates).length > 0) updateNote(note.id, updates);
  }, [debouncedContent, debouncedTitle, note, updateNote]);

  useEffect(() => () => {
    const initialNote = initialNoteRef.current;
    if (!initialNote) return;
    const latestDraft = latestDraftRef.current;
    const updates: { title?: string; content?: string } = {};
    if (latestDraft.title !== initialNote.title) updates.title = latestDraft.title;
    if (latestDraft.content !== initialNote.content) updates.content = latestDraft.content;
    if (Object.keys(updates).length > 0) updateNote(initialNote.id, updates);
  }, [updateNote]);

  function applyTextEdit(edit: TextReplacement) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.focus();
    textarea.setSelectionRange(edit.start, edit.end);
    const inserted = typeof document.execCommand === "function" && document.execCommand("insertText", false, edit.text);
    if (!inserted) textarea.setRangeText(edit.text, edit.start, edit.end, "preserve");
    latestDraftRef.current = { ...latestDraftRef.current, content: textarea.value };
    setDraftContent(textarea.value);
    setPreview(false);
    textarea.focus();
    textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd);
  }

  function formatInline(prefix: string, suffix = prefix, placeholder = "text") {
    const textarea = textareaRef.current;
    if (!textarea) return;
    applyTextEdit(wrapSelection(textarea.value, textarea.selectionStart, textarea.selectionEnd, prefix, suffix, placeholder));
  }

  function formatLines(prefix: string, placeholder?: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    applyTextEdit(prefixSelectedLines(textarea.value, textarea.selectionStart, textarea.selectionEnd, prefix, placeholder));
  }

  function insertTable() {
    const textarea = textareaRef.current;
    if (!textarea) return;
    applyTextEdit(insertTemplate(textarea.selectionStart, textarea.selectionEnd, TABLE_TEMPLATE, 2, 8));
  }

  function handleEditorShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      formatInline("**");
    } else if (key === "i") {
      event.preventDefault();
      formatInline("*");
    } else if (key === "u") {
      event.preventDefault();
      formatInline("<u>", "</u>");
    }
  }

  function addTag(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || !note || !tagInput.trim()) return;
    event.preventDefault();
    const name = tagInput.trim().replace(/^#/, "");
    if (name && !note.tags.some((tag) => tag.name.toLowerCase() === name.toLowerCase())) {
      const colors = ["blue", "purple", "green", "orange", "pink"];
      updateNote(note.id, { tags: [...note.tags, { id: crypto.randomUUID(), name, color: colors[note.tags.length % colors.length] }] });
    }
    setTagInput("");
  }

  if (!note) return <section className="editor-panel no-note flex min-h-0 min-w-0 items-center justify-center"><button className="mobile-back no-note-back" onClick={onBack}><ArrowLeft size={17} /><span>Notes</span></button><div className="welcome-card max-w-sm text-center"><div className="welcome-mark mx-auto grid place-items-center"><FileText size={23} /></div><h2>Your next idea starts here.</h2><p>Select a note from your library or create a new one to get started.</p></div></section>;

  return (
    <section className="editor-panel flex min-h-0 min-w-0 flex-col bg-white dark:bg-slate-950 dark:text-slate-100" aria-label="Editor panel">
      <div className="editor-topbar flex shrink-0 items-center justify-between"><button className="mobile-back" onClick={onBack} aria-label="Back to notes"><ArrowLeft size={17} /><span>Notes</span></button><div className="breadcrumb flex min-w-0 items-center"><span>My workspace</span><span className="crumb-divider">/</span><span>{draftTitle || "Untitled note"}</span><ChevronDown size={14} /></div><div className="editor-actions flex shrink-0 items-center"><span className="saved-indicator"><Check size={13} /> All changes saved</span><button className={`icon-button grid place-items-center rounded-md ${note.isPinned ? "is-pinned" : ""}`} onClick={() => updateNote(note.id, { isPinned: !note.isPinned })} title={note.isPinned ? "Unpin note" : "Pin note"} aria-label={note.isPinned ? "Unpin note" : "Pin note"}><Pin size={16} /></button><button className="icon-button grid place-items-center rounded-md" onClick={onExport} title="Export note as Markdown (Ctrl/Cmd+S)" aria-label="Export note as Markdown"><Download size={16} /></button><button className="icon-button grid place-items-center rounded-md" onClick={() => deleteNote(note.id)} title="Delete note" aria-label="Delete note"><Trash2 size={16} /></button><button className="icon-button grid place-items-center rounded-md" aria-label="More options"><MoreHorizontal size={18} /></button></div></div>

      <div className="editor-scroll min-h-0 flex-1 overflow-y-auto"><div className="document mx-auto w-full"><div className="document-meta flex items-center"><span className="document-type inline-flex items-center"><FileText size={13} /> MARKDOWN NOTE</span><span>·</span><span>Edited {new Date(note.updatedAt).toLocaleDateString([], { month: "long", day: "numeric" })}</span></div>
        <input className="title-input block w-full bg-transparent font-bold" value={draftTitle} onChange={(event) => { latestDraftRef.current = { ...latestDraftRef.current, title: event.target.value }; setDraftTitle(event.target.value); }} aria-label="Note title" placeholder="Untitled note" />
        <div className="tag-editor">{note.tags.map((tag) => <span className={`editor-tag dot-${tag.color}`} key={tag.id}><i />{tag.name}<button onClick={() => updateNote(note.id, { tags: note.tags.filter((item) => item.id !== tag.id) })} aria-label={`Remove ${tag.name} tag`}>×</button></span>)}<input value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={addTag} placeholder={note.tags.length ? "Add tag..." : "+ Add a tag"} aria-label="Add tag, press Enter" /></div>
        <div className="editor-toolbar flex min-w-0 flex-wrap items-center justify-between"><div className="format-tools flex flex-wrap items-center">
          <button onClick={() => formatInline("**")} title="Bold (Ctrl/Cmd+B)" aria-label="Bold"><Bold size={16} /></button>
          <button onClick={() => formatInline("*")} title="Italic (Ctrl/Cmd+I)" aria-label="Italic"><Italic size={16} /></button>
          <button onClick={() => formatInline("<u>", "</u>")} title="Underline (Ctrl/Cmd+U)" aria-label="Underline"><Underline size={16} /></button>
          <button onClick={() => formatInline("~~")} title="Strikethrough" aria-label="Strikethrough"><Strikethrough size={16} /></button>
          <span className="toolbar-divider" />
          <button onClick={() => formatLines("# ", "Heading 1")} title="Heading 1" aria-label="Heading 1"><Heading1 size={17} /></button>
          <button onClick={() => formatLines("## ", "Heading 2")} title="Heading 2" aria-label="Heading 2"><Heading2 size={17} /></button>
          <button onClick={() => formatLines("### ", "Heading 3")} title="Heading 3" aria-label="Heading 3"><Heading3 size={17} /></button>
          <span className="toolbar-divider" />
          <button onClick={() => formatLines("- ")} title="Bulleted list" aria-label="Bulleted list"><List size={16} /></button>
          <button onClick={() => formatLines("1. ")} title="Numbered list" aria-label="Numbered list"><ListOrdered size={16} /></button>
          <button onClick={() => formatInline("[", "](https://example.com)", "link text")} title="Link" aria-label="Insert link"><Link2 size={16} /></button>
          <button onClick={() => formatInline("`", "`", "code")} title="Inline code" aria-label="Inline code"><Code2 size={16} /></button>
          <button onClick={() => formatInline("```\n", "\n```", "code block")} title="Code block" aria-label="Code block"><Quote size={16} /></button>
          <button onClick={insertTable} title="Table" aria-label="Insert table"><Table2 size={16} /></button>
        </div><div className="view-toggle flex items-center"><button className={!preview ? "chosen" : ""} onClick={() => setPreview(false)}><Code2 size={14} /> Write</button><button className={preview ? "chosen" : ""} onClick={() => setPreview(true)}><Eye size={14} /> Preview</button></div></div>
        {preview && <Suspense fallback={<article className="markdown-preview">Preparing preview…</article>}><MarkdownPreview content={draftContent} /></Suspense>}
        <textarea ref={textareaRef} className="markdown-input" style={preview ? { display: "none" } : undefined} value={draftContent} onChange={(event) => { latestDraftRef.current = { ...latestDraftRef.current, content: event.target.value }; setDraftContent(event.target.value); }} onKeyDown={handleEditorShortcut} placeholder="Start writing in Markdown...&#10;&#10;Use # for headings, **bold** for emphasis, and - for lists." spellCheck aria-label="Note content in Markdown" />
        <div className="editor-hint"><span><Save size={13} /> Autosaves after you pause</span><span>Markdown supported</span></div>
      </div></div>
    </section>
  );
}
