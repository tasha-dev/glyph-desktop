import { ClassOnlyProps } from "@/type/component";
import { cn } from "cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { Folder, PlusSquare, Save, SunMoon } from "lucide-react";
import { useModeAnimation } from "react-theme-switch-animation";
import { Kbd } from "./ui/kbd";
import { useKeyboard } from "../hook/useKeyboard";
import { openFile } from "../lib/fileSystem";
import useEditorStore from "../store/editor";
import { saveFile, saveFileAs } from "../lib/fileSystem";
import { toast } from "sonner";
import { getFileName, stripMarkdown } from "../lib/utils";

export default function Footer({ className }: ClassOnlyProps) {
  const { ref, toggleSwitchTheme } = useModeAnimation();
  const { mode, setMarkdown, markdown, resetMarkdown } = useEditorStore();

  async function handleOpen() {
    try {
      const file = await openFile();

      if (file) {
        setMarkdown({
          markdownContent: file.content,
          filePath: file.path,
          name: getFileName(file.path) ?? "untitled.md",
        });
      }
    } catch {
      toast.error("Ahh. An Issue here", {
        description: "There was an error while trying to open the file.",
      });
    }
  }

  async function handleSave() {
    try {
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
      toast.error("Ahh. An Issue here", {
        description: "There was an error while trying to save the file.",
      });
    }
  }

  useKeyboard({
    name: "o",
    handler: handleOpen,
    onCtrl: true,
  });

  useKeyboard({
    name: "s",
    handler: handleSave,
    onCtrl: true,
  });

  useKeyboard({
    handler: toggleSwitchTheme,
    name: "t",
    onCtrl: true,
  });

  useKeyboard({
    handler: resetMarkdown,
    name: "n",
    onCtrl: true,
  });

  const totalWords = stripMarkdown(markdown.markdownContent).length;

  return (
    <footer
      className={cn(
        "p-2 shrink-0 flex items-center justify-between gap-3 flex-wrap",
        className,
      )}
    >
      <div className="flex text-muted-foreground flex-wrap">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                onClick={resetMarkdown}
              >
                <PlusSquare />
              </Button>
            }
          />
          <TooltipContent>
            New <Kbd>Ctrl</Kbd> + <Kbd>N</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"} onClick={handleSave}>
                <Save />
              </Button>
            }
          />
          <TooltipContent>
            Save <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"} onClick={handleOpen}>
                <Folder />
              </Button>
            }
          />
          <TooltipContent>
            Open <Kbd>Ctrl</Kbd> + <Kbd>O</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                onClick={toggleSwitchTheme}
                ref={ref}
              >
                <SunMoon />
              </Button>
            }
          />
          <TooltipContent>
            Toggle Theme <Kbd>Ctrl</Kbd> + <Kbd>T</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="flex gap-3 flex-wrap">
        <span className="text-xs text-primary shrink-0 select-none">
          -- {mode.toUpperCase()} --
        </span>
        {markdown.name !== "" && (
          <span className="text-xs text-muted-foreground shrink-0 select-none">
            {`${markdown.name}`}
          </span>
        )}
        <span className="text-xs text-muted-foreground shrink-0 select-none">
          {totalWords} Words
        </span>
      </div>
    </footer>
  );
}
