import Editor from "./components/editor";
import Layout from "./components/layout";
import { Toaster } from "./components/ui/sonner";
import useEditorStore from "./store/editor";
import { useRef } from "react";
import { FindInPage } from "./components/findInPage";
import "./globals.css";

export default function App() {
  const { setContent, markdown } = useEditorStore();
  const contentRef = useRef<HTMLDivElement>(null);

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
