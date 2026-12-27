# Glyph Desktop

A local-first Markdown editor with Vim keybindings, built with Tauri, React and TipTap.

You write in a rich, rendered view, and your notes are saved as plain Markdown files on your own disk. No account or cloud service is needed.

## Features

- **Rich Markdown editing** with GitHub Flavored Markdown: headings, lists, task lists, tables, links and images
- **Vim keybindings** with normal, insert and visual modes and a block cursor
- **Syntax-highlighted code blocks** using Shiki and a custom `red-monarch` theme
- **Math rendering** with KaTeX
- **Images** can be pasted or dropped in, and are embedded in the file as data URLs
- **Find in page** with match-case and whole-word options
- **Light and dark themes** with an animated switch
- **Native open and save dialogs** for `.md`, `.markdown` and `.txt` files

## Keyboard shortcuts

| Shortcut                                  | Action                                |
| ----------------------------------------- | ------------------------------------- |
| `Ctrl` + `N`                              | New note                              |
| `Ctrl` + `O`                              | Open file                             |
| `Ctrl` + `S`                              | Save file                             |
| `Ctrl` + `T`                              | Toggle theme                          |
| `Ctrl` / `Cmd` + `F`                      | Find in page                          |
| `Enter` / `Shift` + `Enter` (in find bar) | Next / previous match                 |
| `F3` or `Ctrl` / `Cmd` + `G`              | Next match (add `Shift` for previous) |
| `Esc`                                     | Close find bar                        |

## Vim mode

The editor starts in **normal** mode. Press `i` to start typing and `Esc` to return. The current mode is shown in the footer.

| Keys                 | Action                                                        |
| -------------------- | ------------------------------------------------------------- |
| `h` `j` `k` `l`, `w` | Move                                                          |
| `i`, `a`, `o`        | Insert                                                        |
| `v`, `V`             | Visual and visual-line selection                              |
| `d`, `c`, `y`        | Delete, change, yank (yanked text also goes to the clipboard) |
| `u`, `Ctrl` + `R`    | Undo, redo                                                    |
| `:w`                 | Save (see [Known issues](#known-issues))                      |

Key handling is powered by [`@vimee/core`](https://www.npmjs.com/package/@vimee/core), adapted to TipTap in `src/lib/editor/vimExtension.ts`.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [Rust](https://www.rust-lang.org/tools/install), a recent stable release (the crate uses the 2024 edition)
- [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your operating system

### Install and run

```bash
git clone https://github.com/tasha-dev/glyph-desktop.git
cd glyph-desktop
npm install
npm run tauri dev
```

### Build installers

```bash
npm run tauri build
```

The output is written to `src-tauri/target/release/bundle/`.

### Scripts

| Command               | Description                                            |
| --------------------- | ------------------------------------------------------ |
| `npm run tauri dev`   | Run the desktop app with hot reload                    |
| `npm run tauri build` | Build the app and installers                           |
| `npm run dev`         | Run only the Vite dev server (file dialogs need Tauri) |
| `npm run build`       | Type-check and build the frontend                      |
| `npm run preview`     | Preview the frontend build                             |

## Tech stack

- **Shell:** Tauri 2 (Rust), with the `fs`, `dialog` and `opener` plugins
- **UI:** React 19, TypeScript, Tailwind CSS 4, shadcn/Base UI, Lucide icons
- **Editor:** TipTap 3 (ProseMirror), Shiki, KaTeX
- **State:** Zustand
- **Build:** Vite 8

## Project structure

```
src/
├── app.tsx              # App root
├── components/          # Editor, footer, layout, find bar
│   └── ui/              # Reusable UI primitives
├── hook/                # Keyboard shortcut hook
├── lib/
│   ├── editor/          # Vim extension, image insert, code theme
│   ├── fileSystem.ts    # Open and save through Tauri
│   └── findInPage.ts    # Search and scrolling logic
├── store/               # Zustand editor state
├── style/               # Editor and font styles
└── type/                # TypeScript types
src-tauri/
├── src/                 # Rust entry point and plugin setup
├── capabilities/        # App permissions
└── tauri.conf.json      # Window, CSP and bundle settings
```

## Todo

- [x] Arabic text -> rtl
- [x] Why RedMonarchTheme wont work in build
- [ ] Add Download desktop
- [ ] Open with cli
- [ ] Change Name (glyph-desktop to glyph)

## Author

Mahdi Tasha ([@tasha-dev](https://github.com/tasha-dev))
