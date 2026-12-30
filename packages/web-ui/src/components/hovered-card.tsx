import { cn } from "../lib/utils";

export interface HoveredCardProps {
  children: React.ReactNode;
  hovered?: boolean;
  onClick?: () => void;
  onMouseOver?: () => void;
  onMouseOut?: () => void;
  className?: string;
}

function HoveredCard({
  children,
  hovered,
  onClick,
  onMouseOver,
  onMouseOut,
  className,
}: HoveredCardProps) {
  return (
    <div
      data-slot="hovered-card"
      className={cn(
        "cursor-pointer",
        "m-auto",
        "relative",
        "rounded-xl",
        "bg-brand-soft-gray",
        "dark:bg-brand-navy",
        hovered && "animate-shadow-pop-bl",
        className,
      )}
      onClick={onClick}
      onMouseOver={onMouseOver}
      onMouseOut={onMouseOut}
    >
      {children}
    </div>
  );
}

export { HoveredCard };
