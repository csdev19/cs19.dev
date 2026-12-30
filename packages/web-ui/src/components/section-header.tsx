import { cn } from "../lib/utils";

export interface SectionHeaderProps {
  children: React.ReactNode;
  className?: string;
}

function SectionHeader({ children, className }: SectionHeaderProps) {
  return (
    <div data-slot="section-header" className={cn("text-center mb-10", className)}>
      <h2
        className={cn(
          "text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-extrabold tracking-tight",
          "font-[family-name:var(--font-title)]",
          "dark:text-white text-brand-navy",
        )}
      >
        {children}
      </h2>
      <div
        className="mx-auto mt-3 h-1 w-16 rounded-full"
        style={{
          background: "linear-gradient(to right, #FF338F, #F6AE13)",
        }}
      />
    </div>
  );
}

export { SectionHeader };
