import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import CodeBlockShiki from "tiptap-extension-code-block-shiki";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import { cn } from "cn";
import redMonarchTheme from "../lib/editor/redMonarchTheme";
import { insertImageFile } from "../lib/editor/editor";
import { EditorProps } from "../type/component";
import { Vim } from "../lib/editor/vimExtension";
import useEditorStore from "../store/editor";

export default function Editor({
  className,
  dir,
  disabled,
  initialMarkdown = "",
  onChange,
  ref,
}: EditorProps) {
  const { setMode } = useEditorStore();
  const lastEmitted = useRef(initialMarkdown);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: [
      Vim.configure({
        onModeChange: setMode,
        onSave: (md) => console.log("save", md),
        onYank: (text) => navigator.clipboard.writeText(text),
      }),
      StarterKit.configure({ codeBlock: false }),
      CodeBlockShiki.configure({
        defaultTheme: "red-monarch",
        customThemes: [redMonarchTheme],
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Underline,
      Highlight,
      Typography,
      Markdown.configure({
        markedOptions: { gfm: true },
      }),
    ],
    content: initialMarkdown,
    contentType: "markdown",
    immediatelyRender: false,
    autofocus: true,
    editable: !disabled,
    editorProps: {
      attributes: {
        spellcheck: "false",
        class: cn(
          "outline-none p-4 prose prose-neutral mx-auto w-full max-w-2xl dark:prose-invert relative selection:bg-foreground selection:text-background",
          "[&_table]:border [&_table]:border-border [&_td]:border [&_td]:border-border [&_th]:border [&_th]:border-border [&_td]:p-2 [&_th]:p-2",
          "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0",
          "[&_a]:text-sky-500 [&_a]:underline",
          "[&_img]:w-full [&_img]:object-cover [&_img]:rounded-lg [&_img]:block",
          "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0 [&_ul[data-type=taskList]]:space-y-1",
          "[&_ul[data-type=taskList]_li]:flex [&_ul[data-type=taskList]_li]:items-start [&_ul[data-type=taskList]_li]:gap-2",
          "[&_ul[data-type=taskList]_li>div]:flex-1 [&_ul[data-type=taskList]_li>div>p]:m-0",
          "[&_li[data-checked=true]>div]:line-through [&_li[data-checked=true]>div]:text-foreground/40",
        ),
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              return insertImageFile(view, file);
            }
          }
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;
        const file = files[0];
        if (!file.type.startsWith("image/")) return false;

        event.preventDefault();
        const coords = { left: event.clientX, top: event.clientY };
        const pos = view.posAtCoords(coords)?.pos;
        return insertImageFile(view, file, pos);
      },
    },
    onUpdate: ({ editor }) => {
      const markdown = editor.getMarkdown();
      lastEmitted.current = markdown;
      onChangeRef.current?.(markdown);
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (initialMarkdown === lastEmitted.current) return;

    lastEmitted.current = initialMarkdown;
    editor.commands.setContent(initialMarkdown, {
      contentType: "markdown",
      emitUpdate: false,
    });
  }, [initialMarkdown, editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  if (!editor) return null;

  return (
    <EditorContent
      dir={dir}
      ref={ref}
      editor={editor}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={cn(
        "outline-none aria-disabled:opacity-50 aria-disabled:pointer-events-none",
        className,
      )}
    />
  );
}
