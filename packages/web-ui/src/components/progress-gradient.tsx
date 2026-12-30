export interface ProgressGradientProps {
  gradient: number;
}

function ProgressGradient({ gradient }: ProgressGradientProps) {
  return (
    <div
      data-slot="progress-gradient"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        height: "6px",
        width: `${gradient}%`,
        borderTopRightRadius: gradient !== 100 ? "0.5rem" : undefined,
        borderBottomRightRadius: gradient !== 100 ? "0.5rem" : undefined,
        background:
          "var(--brand-gradient, linear-gradient(55.58deg, #ff338f 9.41%, #f6ae13 87.82%))",
      }}
    />
  );
}

export { ProgressGradient };
