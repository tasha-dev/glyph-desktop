import Editor from "./components/editor";
import Layout from "./components/layout";
import { Toaster } from "./components/ui/sonner";
import useEditorStore from "./store/editor";
import { useEffect, useRef } from "react";
import { FindInPage } from "./components/findInPage";
import { invoke } from "@tauri-apps/api/core";
import { readTextFile } from "@tauri-apps/plugin-fs";
import { toast } from "sonner";
import { getFileName } from "./lib/utils";
import "./globals.css";

export default function App() {
  const { setMarkdown, setContent, markdown } = useEditorStore();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function openFromCli() {
      const path = await invoke<string | null>("get_cli_file");
      if (!path) return;

      setMarkdown({
        filePath: path,
        markdownContent: await readTextFile(path),
        name: getFileName(path) ?? "untitled.md",
      });
    }

    openFromCli().catch(() =>
      toast.error("Ahh. An Issue here", {
        description: "Could not open the file",
      }),
    );
  }, [setMarkdown]);

  return (
    <>
      <Toaster position="bottom-center" />
      <FindInPage containerRef={contentRef} />
      <Layout className="relative">
        <Editor
          onChange={setContent}
          initialMarkdown={markdown.markdownContent}
          ref={contentRef}
        />
      </Layout>
    </>
  );
}
