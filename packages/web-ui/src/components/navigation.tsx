import { cn } from "../lib/utils";

export interface NavigationProps {
  children: React.ReactNode;
  scrollProgress?: number;
}

function Navigation({ children, scrollProgress = 0 }: NavigationProps) {
  const isAtBottom = scrollProgress >= 95;

  return (
    <nav
      data-slot="navigation"
      className={cn(
        "transition duration-500 ease-linear",
        scrollProgress <= 10 ? "opacity-100" : "opacity-95",
      )}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 20,
        overflow: "hidden",
        padding: "1rem 0.5rem",
        backgroundColor: isAtBottom
          ? "var(--brand-deep-navy, #000e1f)"
          : "var(--background-color, #fff)",
        color: isAtBottom ? "var(--brand-off-white, #f2f2f7)" : undefined,
      }}
    >
      {children}
    </nav>
  );
}

export { Navigation };
