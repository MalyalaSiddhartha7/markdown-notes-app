# SapphireIQ — Markdown Notes

Markdown Notes App is a responsive notes workspace built with React, TypeScript, Tailwind CSS, Zustand, and Vite. Notes are stored locally in the browser.

## Run locally

```sh
npm install
npm run dev
```

## Features

- Create, edit, delete, pin, tag, search, and filter notes.
- Write Markdown with a live preview, formatting toolbar, and debounced autosave.
- Import Markdown files or a JSON backup; export the selected note as Markdown or all notes as JSON.
- Switch between light and dark themes; preferences persist in local storage.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl/Cmd + N | Create a note |
| Ctrl/Cmd + S | Export the selected note as Markdown |
| Ctrl/Cmd + Shift + E | Export all notes as JSON |
| `/` | Focus note search |
| Ctrl/Cmd + B, I, U | Bold, italic, or underline selected text |
| Escape | Return from editor to notes on phone layouts |

## Checks

```sh
npm test
npm run lint
npm run build
```

## Deploy to Vercel

1. Push the project to a Git provider and import the repository in the Vercel dashboard.
2. Keep the detected Vite settings, or set the build command to `npm run build` and output directory to `dist`.
3. Deploy. `vercel.json` includes the SPA rewrite so nested routes resolve to the app entry point.
4. Verify the generated deployment URL by opening it and checking the notes workspace.

No live deployment is configured by this repository. Follow Vercel's dashboard prompts to create and verify one.
