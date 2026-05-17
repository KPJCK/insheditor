# insheditor

A terminal-native Markdown & JSON editor with live preview, built with Bun + TypeScript + Ink (React for terminals). Catppuccin Mocha theme throughout.

```
╭─ README.md · Ln 5, Col 12 ─────────────────────────────────────────────╮
│ ╭──────────────────────────────────────────────────────────────────╮   │
│ │  PREVIEW                                                         │   │
│ │                                                                  │   │
│ │  ◆ Hello World                                                   │   │
│ │  ═══════════════                                                 │   │
│ │  Some bold text                                                  │   │
│ │  ● item one                                                      │   │
│ ╰──────────────────────────────────────────────────────────────────╯   │
│ ╭──────────────────────────────────────────────────────────────────╮   │
│ │  EDITOR                                                          │   │
│ │  # Hello World                                                   │   │
│ │  Some **bold** text                                              │   │
│ │  - item one                                                      │   │
│ │  █                                                               │   │
│ ╰──────────────────────────────────────────────────────────────────╯   │
│ [EDIT]  ▐Ctrl▌+▐S▌ save  ▐Ctrl▌+▐Q▌ quit  ▐Ctrl▌+▐E▌ explorer          │
╰────────────────────────────────────────────────────────────────────────╯
```

## Features

- **Two-panel layout** — Preview on top, Editor on bottom (50/50 split)
- **Viewer-first UX** — Preview is the default; toggle the Editor on/off with `Ctrl+R`
- **Markdown preview** — gradient H1/H2 with underlines, framed code blocks, blockquote borders, list bullets, inline code pills
- **Syntax highlighting in code blocks** — 190+ languages via `cli-highlight` with a custom Catppuccin Mocha theme (mauve keywords, green strings, peach numbers, blue functions, sapphire types, overlay comments)
- **JSON tree preview** — recursive coloured tree with sapphire brackets, trailing commas, empty-shorthand
- **Inline color preview** — `#ff5733` and `rgb()` literals render in their actual color throughout markdown
- **File explorer** — toggleable sidebar (`Ctrl+E`) with file tree, file ops (new/rename/delete) gated behind a modal action mode (`Space`)
- **Word-wrap** with ANSI-aware breaking — long lines flow onto the next row instead of being truncated
- **Per-panel scrollbar** — rounded-corner scrollbar with mauve thumb; appears only when content exceeds visible rows
- **Stylish key badges** — `▐Ctrl▌+▐S▌` pill-shaped key caps in the BottomBar
- **Undo / Redo / Clipboard** — `Ctrl+Z` / `Ctrl+Y` / `Ctrl+C` / `Ctrl+V` (system clipboard on macOS via pbcopy/pbpaste)
- **Catppuccin Mocha** — palette, rounded panel borders (`╭╮╰╯`), gradient headings (Mauve→Blue, Blue→Sapphire)
- **Persistent shortcut bar** — BottomBar always shows current mode (`[EDIT]` / `[PANELS]`) and context hints

## Installation

Requires [Bun](https://bun.sh) ≥ 1.0.

### 1. Install Bun (if not already installed)

```bash
curl -fsSL https://bun.sh/install | bash
```

Then restart your shell or `source ~/.zshrc` / `source ~/.bashrc` so the `bun` command is on your PATH.

### 2. Clone and install dependencies

```bash
git clone https://github.com/KPJCK/insheditor.git
cd insheditor
bun install
```

### 3. Link it globally so you can run `insheditor` from anywhere

```bash
bun link
```

This registers the `insheditor` binary in your global Bun PATH (`~/.bun/bin/insheditor`). Make sure `~/.bun/bin` is on your `$PATH` — Bun's installer normally adds this automatically. To check:

```bash
echo $PATH | grep -q "$HOME/.bun/bin" && echo "✓ on PATH" || echo "✗ not on PATH"
```

If not on PATH, add this line to your `~/.zshrc` or `~/.bashrc`:

```bash
export PATH="$HOME/.bun/bin:$PATH"
```

### 4. Verify

```bash
which insheditor       # → /Users/you/.bun/bin/insheditor
insheditor --help      # → CLI help text
insheditor README.md   # → open this README in the editor
```

### Uninstall

```bash
cd insheditor
bun unlink             # removes the global symlink
cd .. && rm -rf insheditor
```

## Usage

```bash
insheditor                  # open with no file (Preview only)
insheditor README.md        # open a markdown file
insheditor package.json     # open a JSON file
```

## Keyboard shortcuts

### Global (work from any focused panel)

| Key | Action |
|---|---|
| `Ctrl+S` | Save current file |
| `Ctrl+Q` | Quit (press twice if there are unsaved changes) |
| `Ctrl+E` | Toggle Explorer sidebar (and focus it) |
| `Ctrl+R` | Toggle Editor panel (and focus it) |
| `Ctrl+W` | Toggle PANELS mode (Tab to cycle panels) |

### Editor focus (EDIT mode)

| Key | Action |
|---|---|
| Arrow keys | Move cursor |
| `Enter` | Insert newline (split line at cursor) |
| `Backspace` | Delete char before cursor (merge lines at col 0) |
| `Delete` / `Fn+Backspace` | Delete char after cursor |
| `Home` / `End` | Jump to start / end of line |
| `Tab` | Insert 2 spaces (or cycle panels in PANELS mode) |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo (100-step history) |
| `Ctrl+C` / `Ctrl+V` | Copy current line / Paste from clipboard |
| `Page Up` / `Page Down` | Jump half a screen |

### Explorer focus

| Key | Action |
|---|---|
| `↑` `↓` | Navigate |
| `Enter` / `→` | Open file or expand folder |
| `←` | Collapse folder / go to parent |
| `[` `]` | Resize Explorer (shrink / grow, min 16 / max 40 columns) |
| `Space` | Enter **action mode** for file operations |
| `Ctrl+R` | If a file is selected: load it AND open Editor |

### Explorer action mode (after pressing Space)

| Key | Action |
|---|---|
| `n` | New file (inline prompt) |
| `r` | Rename selected (inline prompt) |
| `d` | Delete selected (uses `trash` CLI if available, else `unlink`) |
| `Space` / `Esc` | Exit action mode |

### Preview focus

| Key | Action |
|---|---|
| `↑` `↓` | Scroll one line |
| `Page Up` / `Page Down` | Scroll half a screen |

## Architecture

```
src/
├── index.tsx              # CLI entry (citty + Ink render with alternateScreen)
├── app.tsx                # Root component, composes hooks and global keyboard
├── components/
│   ├── TopBar/            # Filename · ● unsaved · Ln/Col
│   ├── BottomBar/         # Mode label + pill-shaped key badge hints
│   ├── Editor/            # Text buffer rendering + cursor + keyboard input
│   ├── Preview/           # Live preview with scrollbar, word-wrap, padding
│   └── Explorer/          # File tree + modal action mode
├── hooks/
│   ├── editorOps.ts       # Pure cursor/line operations (insertChar, moveCursor, …)
│   ├── useEditor.ts       # useReducer-based hook with undo/redo
│   ├── explorerOps.ts     # Pure file tree logic (buildTree, toggleExpand, …)
│   ├── useExplorer.ts     # Hook with file ops, navigate/action mode state
│   └── useFile.ts         # Disk I/O + file type detection
├── renderers/
│   ├── markdown.tsx       # marked → ANSI lines (renderMarkdownLines)
│   ├── json-tree.tsx      # Recursive JSON → ANSI lines (renderJsonLines)
│   └── codeHighlight.ts   # cli-highlight wrapped with Catppuccin Mocha theme
├── theme/
│   ├── mocha.ts           # Catppuccin Mocha hex palette
│   └── gradient.ts        # Character-by-character RGB interpolation
└── utils/
    ├── colorize.ts        # Detect & ANSI-wrap #hex / rgb() literals
    ├── scrollbar.ts       # Build ╷│█│╵ scrollbar character array
    ├── visibleLength.ts   # ANSI-aware string width
    ├── wrapLines.ts       # wrap-ansi-based word wrap for ANSI-coloured lines
    └── detectFileType.ts  # Extension → 'markdown' | 'json' | 'unknown'
```

## Tech stack

- **[Bun](https://bun.sh)** — JavaScript runtime, package manager, test runner
- **[Ink v7](https://github.com/vadimdemedes/ink)** — React for terminals (yoga flexbox layout)
- **[React 19](https://react.dev)** — UI library
- **TypeScript** — strict mode, `react-jsx` transform
- **[marked](https://marked.js.org)** — Markdown parser
- **[cli-highlight](https://github.com/felixfbecker/cli-highlight)** — Syntax highlighting (190+ languages via highlight.js)
- **[wrap-ansi](https://github.com/chalk/wrap-ansi)** — ANSI-aware text wrapping
- **[citty](https://github.com/unjs/citty)** — CLI argument parsing

## Development

```bash
# Run the test suite
bun test

# Run a single test file
bun test tests/utils/colorize.test.ts

# Start the app from source
bun src/index.tsx README.md

# Type check
bunx tsc --noEmit
```

Tests live alongside `src/` in the `tests/` folder, with one test file per source unit (gradient, editorOps, explorerOps, detectFileType, colorize, wrapLines, codeHighlight).

## Theme

The Catppuccin Mocha palette is in [`src/theme/mocha.ts`](src/theme/mocha.ts). Adjust any hex values there to retheme the entire app — every component reads from the same palette.

## License

MIT

## Credits

Built with [Claude Code](https://claude.com/claude-code) using a structured plan-review-fix workflow:
- **plan.md** — task-by-task implementation plan
- **spec.md** — design spec
- **review.md** — multi-round code review rounds with `CHANGES_REQUESTED` / `APPROVE_WITH_NITS` verdicts and applied fixes
