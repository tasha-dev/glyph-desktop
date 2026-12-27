# Glyph

A local-first Markdown editor with Vim keybindings, built with Tauri, React and TipTap.

You write in a rich, rendered view, and your notes are saved as plain Markdown files on your own disk. No account or cloud service is needed.

**[Web version](https://github.com/tasha-dev/glyph)** · **[Try it online](https://glyph-sigma.vercel.app/)**

- [Download and install](#download-and-install)
- [Using Glyph](#using-glyph)
- [Known issues](#known-issues)
- [Build from source](#build-from-source)
- [Publishing a release](#publishing-a-release)

## Screen Shots

![ScreenShot Number 1](public/screenShot.png)

## Features

- **Rich Markdown editing** with GitHub Flavored Markdown: headings, lists, task lists, tables, links and images
- **Vim keybindings** with normal, insert and visual modes and a block cursor
- **Open files from the terminal** with `glyph notes.md`
- **Syntax-highlighted code blocks** using Shiki and a custom `red-monarch` theme
- **Math rendering** with KaTeX
- **Images** can be pasted or dropped in, and are embedded in the file as data URLs
- **Find in page** with match-case and whole-word options
- **Light and dark themes** with an animated switch
- **Native open and save dialogs** for Markdown and text files

## Download and install

Get the newest version from the **[latest release page](https://github.com/tasha-dev/glyph-desktop/releases/latest)**, under **Assets**.

| Your system                     | File to download              |
| ------------------------------- | ----------------------------- |
| Windows (64-bit)                | `..._x64-setup.exe` or `.msi` |
| macOS, Apple silicon (M series) | `..._aarch64.dmg`             |
| macOS, Intel                    | `..._x64.dmg`                 |
| Ubuntu, Debian, Mint            | `..._amd64.deb`               |
| Fedora, openSUSE                | `...x86_64.rpm`               |
| Other Linux                     | `..._amd64.AppImage`          |
| Arch, Manjaro, EndeavourOS      | `...x86_64.pkg.tar.zst`       |

### Windows

Run the installer. The app is not code-signed, so if SmartScreen appears, choose **More info**, then **Run anyway**.

### macOS

Open the `.dmg` and drag **glyph** into **Applications**. The app is not signed or notarized, so macOS may block it or say it is damaged. If you trust the download, run:

```bash
xattr -cr /Applications/glyph.app
```

### Linux

Run the command for your file in the download folder:

```bash
# Debian / Ubuntu
sudo apt install ./glyph_*_amd64.deb

# Fedora
sudo dnf install ./glyph-*.x86_64.rpm

# Arch
sudo pacman -U ./glyph-bin-*.pkg.tar.zst

# AppImage (no installation)
chmod +x glyph_*_amd64.AppImage
./glyph_*_amd64.AppImage
```

## Using Glyph

### Open and save

Press `Ctrl` + `O` to open a `.md`, `.markdown` or `.txt` file, and `Ctrl` + `S` to save. A new note asks where to save the first time.

Changes are **not saved automatically**, so save before you close the app or open another file.

### Open from the terminal

```bash
glyph notes.md
```

The file must already exist.

- **Linux:** the `.deb`, `.rpm` and Arch packages make `glyph` available right away.
- **macOS:** add an alias to `~/.zshrc`: `alias glyph="/Applications/glyph.app/Contents/MacOS/glyph"`
- **Windows:** add the folder containing `glyph.exe` to your `PATH`.

### Keyboard shortcuts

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

### Vim mode

The editor starts in **normal** mode. Press `i` to start typing and `Esc` to return. The current mode is shown in the footer.

| Keys                                 | Action                                                 |
| ------------------------------------ | ------------------------------------------------------ |
| `h` `j` `k` `l`, `w`, `gg`, `G`, `f` | Move                                                   |
| `i`, `a`, `o`                        | Insert                                                 |
| `v`, `V`                             | Visual and visual-line selection                       |
| `d`, `c`, `y`, `p`                   | Delete, change, yank (also to the clipboard) and paste |
| `>>`, `~`, `r`, `J`                  | Indent, toggle case, replace, join                     |
| `/pattern`, `:s/old/new/`            | Search and substitute                                  |
| `ma`, `'a`, `qa`, `q`, `@a`          | Marks and macros                                       |
| `u`, `Ctrl` + `R`                    | Undo, redo                                             |

## Known issues

> **Back up important files before editing them.**

- Do not use `:w`. It can save **empty content** and clear the editor. Use `Ctrl` + `S`.
- Pressing `u` repeatedly can undo the file load itself and leave the document empty.
- Saving an edited file rewrites its Markdown. Front matter, raw HTML and footnotes can be damaged.
- `Ctrl` + `N`, opening another file or closing the app discards unsaved changes without asking.
- `.` (repeat) does not work and can insert blank lines.
- Visual-block mode is not available.
- The footer's "Words" number is actually a character count.

## Build from source

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- [Rust](https://www.rust-lang.org/tools/install), a recent stable release (the crate uses the 2024 edition)
- [Tauri system dependencies](https://tauri.app/start/prerequisites/) for your operating system

### Build

```bash
git clone https://github.com/tasha-dev/glyph-desktop.git
cd glyph-desktop
npm install
npm run tauri build
```

You build for the system you are on. Results are in `src-tauri/target/release/`:

- the program itself: `glyph` (`glyph.exe` on Windows)
- installers: the `bundle/` folder

### Develop

```bash
npm run tauri dev                              # run with hot reload
npm run tauri dev -- -- -- /full/path/note.md  # run and open a file
```

`npm run dev` starts only the web frontend, where file features do not work.

### Project structure

```
src/
├── app.tsx              # App root
├── components/          # Editor, footer, find bar, UI primitives
├── hook/                # Keyboard shortcut hook
├── lib/                 # Vim extension, file access, search
├── store/               # Zustand editor state
├── style/               # Editor and font styles
└── type/                # TypeScript types
src-tauri/
├── src/                 # Rust entry point and commands
├── capabilities/        # App permissions
└── tauri.conf.json      # App, window and bundle settings
```

Key handling is powered by [`@vimee/core`](https://www.npmjs.com/package/@vimee/core), adapted to TipTap in `src/lib/editor/vimExtension.ts`.

## Publishing a release

GitHub Actions (`.github/workflows/release.yml`) builds every platform and publishes the release when you push a version tag.

1. Set the new `version` in `src-tauri/tauri.conf.json` and commit.
2. Tag it with the same number and push:

```bash
git tag v1.0.1
git push origin main v1.0.1
```

## Author

Mahdi Tasha ([@tasha-dev](https://github.com/tasha-dev))
