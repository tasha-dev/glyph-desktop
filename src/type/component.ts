import type { ReactNode } from "react";

export interface ChildrenOnlyPrps {
  children: ReactNode;
}

export interface ClassOnlyProps {
  className?: string;
}

export type SimpleComponentProps = ChildrenOnlyPrps & ClassOnlyProps;
