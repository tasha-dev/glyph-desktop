import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
import {
  TextBuffer,
  createInitialContext,
  processKeystroke,
} from "@vimee/core";

type Block = { from: number; to: number; textStart: number; text: string };

export type VimOptions = {
  onModeChange?: (mode: string) => void;
  onSave?: (markdown: string) => void;
  onYank?: (text: string) => void;
};

const getBlocks = (doc: PMNode): Block[] => {
  const blocks: Block[] = [];
  doc.descendants((node, pos) => {
    if (node.isTextblock) {
      blocks.push({
        from: pos,
        to: pos + node.nodeSize,
        textStart: pos + 1,
        text: node.textContent,
      });
      return false;
    }
    return true;
  });
  return blocks;
};

const lcToPos = (blocks: Block[], line: number, col: number) => {
  const b = blocks[Math.max(0, Math.min(line, blocks.length - 1))];
  return b.textStart + Math.max(0, Math.min(col, b.text.length));
};

const posToLc = (blocks: Block[], pos: number) => {
  let line = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].textStart <= pos) line = i;
    else break;
  }
  const b = blocks[line];
  return { line, col: Math.max(0, Math.min(pos - b.textStart, b.text.length)) };
};

// minimal single-range diff between two strings
const charDiff = (a: string, b: string) => {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (
    s < a.length - p &&
    s < b.length - p &&
    a[a.length - 1 - s] === b[b.length - 1 - s]
  )
    s++;
  return { start: p, end: a.length - s, insert: b.slice(p, b.length - s) };
};

function applyContent(
  view: EditorView,
  oldBlocks: Block[],
  newLines: string[],
) {
  const tr = view.state.tr;
  const oldLines = oldBlocks.map((b) => b.text);
  if (oldLines.join("\n") === newLines.join("\n")) return tr;

  if (oldLines.length === newLines.length) {
    // same line count: patch changed lines bottom-to-top so positions stay valid
    for (let i = oldLines.length - 1; i >= 0; i--) {
      if (oldLines[i] === newLines[i]) continue;
      const d = charDiff(oldLines[i], newLines[i]);
      const base = oldBlocks[i].textStart;
      tr.insertText(d.insert, base + d.start, base + d.end);
    }
    return tr;
  }

  // line count changed (dd, o, O, p, J ...): replace the differing middle blocks
  let p = 0;
  const max = Math.min(oldLines.length, newLines.length);
  while (p < max && oldLines[p] === newLines[p]) p++;
  let s = 0;
  while (
    s < max - p &&
    oldLines[oldLines.length - 1 - s] === newLines[newLines.length - 1 - s]
  )
    s++;

  const oldMid = oldBlocks.slice(p, oldBlocks.length - s);
  const newMid = newLines.slice(p, newLines.length - s);
  const from = oldMid.length ? oldMid[0].from : p > 0 ? oldBlocks[p - 1].to : 0;
  const to = oldMid.length ? oldMid[oldMid.length - 1].to : from;

  const { paragraph } = view.state.schema.nodes;
  const nodes = newMid.map((t) =>
    paragraph.create(null, t ? view.state.schema.text(t) : null),
  );
  if (nodes.length) tr.replaceWith(from, to, nodes);
  else tr.delete(from, to);
  return tr;
}

export const Vim = Extension.create<VimOptions>({
  name: "vim",

  addProseMirrorPlugins() {
    const { editor, options } = this;
    let ctx: any = createInitialContext({ line: 0, col: 0 });
    let lastMode = ctx.mode;

    return [
      new Plugin({
        key: new PluginKey("vim"),
        props: {
          handleKeyDown(view, e) {
            if (e.metaKey || e.altKey) return false;
            if (["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key))
              return false;
            if (e.isComposing) return false;

            // insert mode: TipTap handles typing; we only intercept Escape
            if (ctx.mode === "insert" && e.key !== "Escape") return false;

            // undo/redo go through ProseMirror's history, not vimee's buffer
            if (ctx.mode === "normal" && ctx.phase === "idle") {
              if (e.key === "u" && !e.ctrlKey) {
                e.preventDefault();
                editor.commands.undo();
                return true;
              }
              if (e.ctrlKey && e.key === "r") {
                e.preventDefault();
                editor.commands.redo();
                return true;
              }
            }
            if (e.ctrlKey) return false; // let browser shortcuts through

            e.preventDefault();

            // 1. rebuild vim state from the document
            const blocks = getBlocks(view.state.doc);
            const buffer = new TextBuffer(blocks.map((b) => b.text).join("\n"));
            const cursor = posToLc(blocks, view.state.selection.head);
            ctx = { ...ctx, cursor };

            // 2. run the engine
            const { newCtx, actions } = processKeystroke(e.key, ctx, buffer);
            ctx = newCtx;

            // 3. apply content changes
            const tr = applyContent(
              view,
              blocks,
              buffer.getContent().split("\n"),
            );

            // 4. apply cursor / selection
            const nb = getBlocks(tr.doc);
            const head = lcToPos(nb, ctx.cursor.line, ctx.cursor.col);
            const mode: string = ctx.mode;
            if (mode === "visual" && ctx.visualAnchor) {
              const a = lcToPos(
                nb,
                ctx.visualAnchor.line,
                ctx.visualAnchor.col,
              );
              const [lo, hi] = a <= head ? [a, head + 1] : [head, a + 1];
              tr.setSelection(
                TextSelection.create(
                  tr.doc,
                  lo,
                  Math.min(hi, tr.doc.content.size - 1),
                ),
              );
            } else if (mode === "visual-line" && ctx.visualAnchor) {
              const l1 = Math.min(ctx.visualAnchor.line, ctx.cursor.line);
              const l2 = Math.max(ctx.visualAnchor.line, ctx.cursor.line);
              tr.setSelection(
                TextSelection.create(
                  tr.doc,
                  nb[l1].textStart,
                  nb[l2].textStart + nb[l2].text.length,
                ),
              );
            } else {
              tr.setSelection(TextSelection.create(tr.doc, head));
            }
            view.dispatch(tr.setMeta("vim", true).scrollIntoView());

            // 5. side effects
            view.dom.dataset.vimMode = mode;
            if (mode !== lastMode) {
              lastMode = mode;
              options.onModeChange?.(mode);
            }
            for (const a of actions as any[]) {
              if (a.type === "yank") options.onYank?.(a.text ?? "");
              if (a.type === "save")
                options.onSave?.((editor as any).getMarkdown());
            }
            return true;
          },

          // block cursor for normal/visual modes
          decorations(state) {
            if (ctx.mode === "insert") return null;
            const { head, empty } = state.selection;
            const $h = state.doc.resolve(head);
            if (!$h.parent.isTextblock) return null;
            if (head < $h.end()) {
              return DecorationSet.create(state.doc, [
                Decoration.inline(head, head + 1, { class: "vim-cursor" }),
              ]);
            }
            const w = document.createElement("span");
            w.className = "vim-cursor vim-cursor-eol";
            w.textContent = "\u00a0";
            return DecorationSet.create(state.doc, [
              Decoration.widget(head, w, { side: 1 }),
            ]);
          },
        },
        view(view) {
          view.dom.dataset.vimMode = ctx.mode;
          return {};
        },
      }),
    ];
  },
});
