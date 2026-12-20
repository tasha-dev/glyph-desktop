import { saveFile, saveFileAs } from "../lib/fileSystem";
import { UseEditorStoreType } from "../type/store";
import { toast } from "sonner";
import { create } from "zustand";

const initalMarkdown = {
  filePath: undefined,
  markdownContent: "",
  name: "",
};

const useEditorStore = create<UseEditorStoreType>((set) => ({
  mode: "normal",
  markdown: initalMarkdown,
  setMarkdown: (markdown) => set({ markdown }),
  setMode: (mode) => set({ mode }),
  resetMarkdown: () => set({ markdown: initalMarkdown }),
  setContent: (markdownContent) =>
    set((state) => {
      if (!state.markdown) return state;

      return {
        markdown: {
          ...state.markdown,
          markdownContent,
        },
      };
    }),
}));

export default useEditorStore;

export async function handleSave() {
  try {
    const { markdown, setMarkdown } = useEditorStore();

    if (markdown.filePath) {
      await saveFile(markdown.filePath, markdown.markdownContent);
    } else {
      const path = await saveFileAs(markdown.markdownContent);

      if (path) {
        setMarkdown({
          ...markdown,
          filePath: path,
        });
      }
    }

    toast.success("YAY. Successfull", {
      description: "The file is updated successfully. It's saved now.",
    });
  } catch (error) {
    console.error("Failed to save file:", error);
  }
}
