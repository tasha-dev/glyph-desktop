import type { ReactNode } from "react";

export interface ChildrenOnlyPrps {
  children: ReactNode;
}

export interface ClassOnlyProps {
  className?: string;
}

export type SimpleComponentProps = ChildrenOnlyPrps & ClassOnlyProps;

export interface EditorProps {
  className?: string;
  initialMarkdown?: string;
  onChange?: (markdown: string) => void;
  ref?: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  dir?: "rtl" | "ltr";
}
