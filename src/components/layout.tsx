import { SimpleComponentProps } from "@/type/component";
import { ScrollArea } from "./ui/scroll-area";
import Footer from "./footer";
import { cn } from "cn";

export default function Layout({ children, className }: SimpleComponentProps) {
  return (
    <section
      className={cn(
        "h-dvh overflow-hidden flex flex-col bg-background",
        className,
      )}
    >
      <ScrollArea className={"h-full py-12 px-8 overflow-hidden"}>
        <main className="max-w-xl flex flex-col gap-5 mx-auto">{children}</main>
      </ScrollArea>
      <Footer />
    </section>
  );
}
