import { Button } from "./ui/button";
import { ClassOnlyProps } from "@/type/component";
import { cn } from "cn";

export default function Footer({ className }: ClassOnlyProps) {
  return (
    <footer
      className={cn(
        "p-2 shrink-0 border-t border-input flex items-center justify-between gap-3",
        className,
      )}
    >
      <div className="flex-1 flex overflow-hidden">
        <Button size={"icon-xs"} variant={"ghost"}>
          H
        </Button>
      </div>
    </footer>
  );
}
