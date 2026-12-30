export interface SectionProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

function Section({ children, className, style }: SectionProps) {
  return (
    <section data-slot="section" style={style} className={className}>
      {children}
    </section>
  );
}

export { Section };
