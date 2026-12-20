import Editor from "./components/editor";
import Layout from "./components/layout";
import { Toaster } from "./components/ui/sonner";
import "./globals.css";
import useEditorStore from "./store/editor";

export default function App() {
  const { setContent, markdown } = useEditorStore();

  return (
    <>
      <Toaster position="bottom-center" />
      <Layout className="relative">
        <Editor
          onChange={setContent}
          initialMarkdown={markdown.markdownContent}
        />
      </Layout>
    </>
  );
}
