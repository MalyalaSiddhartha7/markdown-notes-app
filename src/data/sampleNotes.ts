import type { Note } from "../types/note";

export const sampleNotes: Note[] = [
  {
    id: "1",
    title: "React Fundamentals",
    content: "# React Fundamentals\n\nLearn components, props and hooks.",
    tags: [{ id: "t1", name: "React", color: "blue" }],
    isPinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "TypeScript Notes",
    content: "# TypeScript\n\nLearn interfaces and types.",
    tags: [{ id: "t2", name: "TypeScript", color: "purple" }],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "JavaScript Concepts",
    content: "# JavaScript\n\nLearn ES6 and modern JavaScript.",
    tags: [{ id: "t3", name: "JavaScript", color: "yellow" }],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Project Ideas",
    content: "# Project Ideas\n\nBuild interesting frontend projects.",
    tags: [{ id: "t4", name: "Projects", color: "green" }],
    isPinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Daily Learning",
    content: "# Daily Learning\n\nTrack daily progress and goals.",
    tags: [],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
