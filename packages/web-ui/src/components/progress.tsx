export interface ProgressCircleProps {
  radius: number;
  stroke: number;
  color: string;
  percent: number;
}

function ProgressCircle({ radius, stroke, color, percent }: ProgressCircleProps) {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = ((100 - percent) * circumference) / 100;

  return (
    <svg data-slot="progress-circle" height={radius * 2} width={radius * 2}>
      <circle
        className="transition-all duration-700 ease-in-out"
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={`${circumference} ${circumference}`}
        style={{ strokeDashoffset }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
      />
    </svg>
  );
}

export { ProgressCircle };
