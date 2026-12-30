import { cn } from "../lib/utils";

export type LinkType = "internal" | "external";

export interface LinkBaseProps {
  href: string;
  className?: string;
  children: React.ReactNode;
}

export interface LinkButtonProps extends LinkBaseProps {
  type?: LinkType;
}

const BASE_STYLES =
  "transition duration-300 ease-in-out hover:scale-105 flex justify-center py-3 my-3 text-brand-off-white rounded-xl text-xl";

const GRADIENT_CLASSES = "bg-gradient-to-r from-brand-pink to-brand-orange";

function LinkInternal({ href, children, className }: LinkBaseProps) {
  return (
    <a data-slot="link-button" href={href} className={cn(BASE_STYLES, GRADIENT_CLASSES, className)}>
      {children}
    </a>
  );
}

function LinkExternal({ href, children, className }: LinkBaseProps) {
  return (
    <a
      data-slot="link-button"
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(BASE_STYLES, "break-words", GRADIENT_CLASSES, className)}
    >
      {children}
    </a>
  );
}

function LinkButton({ href = "", children, className, type = "internal" }: LinkButtonProps) {
  if (type === "external") {
    return (
      <LinkExternal href={href} className={className}>
        {children}
      </LinkExternal>
    );
  }

  return (
    <LinkInternal href={href} className={className}>
      {children}
    </LinkInternal>
  );
}

export { LinkButton, LinkInternal, LinkExternal };
