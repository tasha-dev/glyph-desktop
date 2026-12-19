import { ClassOnlyProps } from "@/type/component";
import { cn } from "cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { Folder, Save, SunMoon, Type } from "lucide-react";
import { useModeAnimation } from "react-theme-switch-animation";

export default function Footer({ className }: ClassOnlyProps) {
  const { ref, toggleSwitchTheme } = useModeAnimation();

  return (
    <footer
      className={cn(
        "p-2 shrink-0 flex items-center justify-between gap-3",
        className,
      )}
    >
      <div className="flex-1 flex text-muted-foreground">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"}>
                <Save />
              </Button>
            }
          />
          <TooltipContent>Save</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"}>
                <Folder />
              </Button>
            }
          />
          <TooltipContent>Open</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"}>
                <Type />
              </Button>
            }
          />
          <TooltipContent>Open</TooltipContent>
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
          <TooltipContent>Toggle Theme</TooltipContent>
        </Tooltip>
      </div>
      <span className="text-xs text-muted-foreground shrink-0">0 Words</span>
    </footer>
  );
}
