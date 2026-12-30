import { cn } from "../lib/utils";

export type BrandButtonColor = "primary" | "secondary" | "tertiary" | "none";
export type BrandButtonMode = "raised" | "icon";

export interface BrandButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  color?: BrandButtonColor;
  mode?: BrandButtonMode;
}

const colorMap: Record<Exclude<BrandButtonColor, "none">, string> = {
  primary: "bg-brand-pink text-brand-off-white",
  secondary: "bg-brand-orange text-brand-off-white",
  tertiary: "bg-brand-blue text-brand-off-white",
};

function BrandButton({
  children,
  className,
  color = "none",
  mode = "raised",
  ...props
}: BrandButtonProps) {
  const modeClasses = mode === "icon" ? "p-1 rounded-full" : "py-3 px-7";

  return (
    <button
      data-slot="brand-button"
      type="button"
      className={cn(modeClasses, color !== "none" && colorMap[color], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export { BrandButton };
