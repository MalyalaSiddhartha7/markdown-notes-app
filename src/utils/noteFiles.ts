import type { Note } from "../types/note";

interface NotesExport {
  format: "sapphireiq-notes";
  version: 1;
  notes: Note[];
}

export function serializeNotesJson(notes: Note[]): string {
  const data: NotesExport = { format: "sapphireiq-notes", version: 1, notes };
  return JSON.stringify(data, null, 2);
}

function isTag(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const tag = value as Record<string, unknown>;
  return typeof tag.id === "string" && typeof tag.name === "string" && typeof tag.color === "string";
}

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") return false;
  const note = value as Record<string, unknown>;
  return typeof note.id === "string"
    && typeof note.title === "string"
    && typeof note.content === "string"
    && Array.isArray(note.tags)
    && note.tags.every(isTag)
    && typeof note.isPinned === "boolean"
    && typeof note.createdAt === "string"
    && typeof note.updatedAt === "string";
}

export function parseNotesJson(source: string): Note[] {
  const parsed: unknown = JSON.parse(source);
  const notes = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && "notes" in parsed
      ? (parsed as { notes: unknown }).notes
      : null;
  if (!Array.isArray(notes) || !notes.every(isNote)) {
    throw new Error("This JSON file does not contain valid Markdown Notes App notes.");
  }
  return notes;
}

export function parseMarkdownNote(source: string, filename: string): Note {
  const titleMatch = source.match(/^#\s+(.+)\s*$/m);
  const title = titleMatch?.[1]?.trim() || filename.replace(/\.(md|markdown)$/i, "") || "Imported note";
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title,
    content: source,
    tags: [],
    isPinned: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function serializeNoteMarkdown(note: Note): string {
  const heading = `# ${note.title}`;
  const content = note.content.trim();
  if (content === heading || content.startsWith(`${heading}\n`)) return `${content}\n`;
  return `${heading}\n\n${note.content}${note.content.endsWith("\n") ? "" : "\n"}`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function safeFilename(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "note";
}
