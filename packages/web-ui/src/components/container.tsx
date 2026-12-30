import type { ReactNode } from "react";

import { cn } from "../lib/utils";

export type ContainerModes = "normal" | "plain";

export interface ContainerProps {
  children: ReactNode;
  className?: string;
  mode?: ContainerModes;
}

function Container({ children, className, mode = "normal" }: ContainerProps) {
  return (
    <div
      data-slot="container"
      className={cn(mode === "normal" && "container mx-auto", "px-6 md:px-8", className)}
    >
      {children}
    </div>
  );
}

export { Container };
