/**
 * The banner behind the header: the cs19 mark tiled as lit isometric prisms,
 * painted at one pixel per dot and read back as a halftone of small diamonds.
 */

type Point = readonly [number, number];

/** The three faces of the mark, in units of one prism's radius. */
const MARK: Record<"top" | "left" | "right", Point[]> = {
  top: [
    [0, -0.982],
    [0.208, -0.857],
    [-0.339, -0.531],
    [-0.033, -0.349],
    [0.52, -0.684],
    [0.802, -0.514],
    [0, -0.045],
    [-0.802, -0.514],
  ],
  left: [
    [-0.865, -0.408],
    [-0.061, 0.057],
    [-0.061, 0.386],
    [-0.618, 0.057],
    [-0.618, 0.382],
    [-0.061, 0.704],
    [-0.061, 0.986],
    [-0.865, 0.524],
  ],
  right: [
    [0.867, -0.408],
    [0.863, 0.524],
    [0.076, 0.98],
    [0.073, 0.7],
    [0.62, 0.382],
    [0.62, -0.265],
  ],
};

const DOT = 4;
const RADIUS = 13;
const STRENGTH = 0.9;
const FRAME_MS = 130;
const DRIFT_PER_FRAME = 0.012;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (lo: number, hi: number, v: number) => {
  const u = clamp((v - lo) / (hi - lo));
  return u * u * (3 - 2 * u);
};
const grey = (v: number) => {
  const n = Math.round(255 * clamp(v));
  return `rgb(${n},${n},${n})`;
};

/** Paints the lit prisms, one pixel per halftone dot. */
function paintPrisms(p: CanvasRenderingContext2D, cols: number, rows: number, time: number) {
  p.fillStyle = "#000";
  p.fillRect(0, 0, cols, rows);

  const halfWidth = RADIUS * 0.866;
  const mid = cols / 2;
  const span = Math.ceil(mid / (2 * halfWidth)) + 1;

  for (let row = -1; row * 1.5 * RADIUS < rows + RADIUS; row++) {
    for (let col = -span; col <= span; col++) {
      const x = mid + (col + (row & 1) / 2) * 2 * halfWidth;
      const y = row * 1.5 * RADIUS + RADIUS * 1.05;
      const u = (x - mid) / halfWidth;
      const wave =
        0.5 +
        0.28 * Math.sin(u * 0.34 + row * 0.9 + time) +
        0.22 * Math.sin(u * 0.23 - row * 0.9 - time * 0.7);
      const light = 0.42 + 0.62 * wave;

      const face = (points: Point[], from: Point, to: Point, start: number, end: number) => {
        const gradient = p.createLinearGradient(from[0], from[1], to[0], to[1]);
        gradient.addColorStop(0, grey(start * light));
        gradient.addColorStop(1, grey(end * light));
        p.fillStyle = gradient;
        p.beginPath();
        for (const [px, py] of points) p.lineTo(x + px * RADIUS, y + py * RADIUS);
        p.closePath();
        p.fill();
      };
      face(MARK.left, [x - halfWidth, y], [x, y + RADIUS], 0.72, 0.52);
      face(MARK.right, [x, y + RADIUS], [x + halfWidth, y], 0.34, 0.5);
      face(MARK.top, [x - halfWidth, y], [x + halfWidth, y - RADIUS], 0.85, 1);
    }
  }
}

export function mountPrismBanner(canvas: HTMLCanvasElement) {
  const source = document.createElement("canvas");
  const prisms = source.getContext("2d", { willReadFrequently: true });
  const screen = canvas.getContext("2d");
  if (!prisms || !screen) return;

  let time = 0;

  const draw = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    const cols = Math.ceil(width / DOT) + 1;
    const rows = Math.ceil(height / DOT) + 1;
    if (source.width !== cols || source.height !== rows) {
      source.width = cols;
      source.height = rows;
    }
    paintPrisms(prisms, cols, rows, time);
    const pixels = prisms.getImageData(0, 0, cols, rows).data;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    screen.setTransform(ratio, 0, 0, ratio, 0, 0);
    screen.clearRect(0, 0, width, height);

    for (let j = 0; j < rows; j++) {
      const fade = 1 - smoothstep(0.4, 1, (j * DOT) / height);
      if (fade <= 0) continue;
      for (let i = 0; i < cols; i++) {
        const value = (pixels[(j * cols + i) * 4] ?? 0) / 255;
        const x = i * DOT;
        const y = j * DOT + 2;
        // The reading column stays dimmer so the navigation is always legible.
        const calm = 0.32 + 0.68 * smoothstep(260, 480, Math.abs(x - width / 2));
        const alpha = (0.06 + 0.94 * value ** 0.75) * fade * calm * STRENGTH;
        if (alpha < 0.015) continue;

        // Pink on the left, amber on the right, slightly slanted.
        const mix = clamp(x / width + (j / rows - 0.5) * 0.18);
        const red = Math.round(255 - 9 * mix);
        const green = Math.round(51 + 123 * mix);
        const blue = Math.round(143 - 124 * mix);
        screen.fillStyle = `rgba(${red},${green},${blue},${alpha.toFixed(3)})`;

        const r = 0.5 + 2 * Math.sqrt(value) * (0.55 + 0.45 * fade);
        screen.beginPath();
        screen.moveTo(x, y - r);
        screen.lineTo(x + r, y);
        screen.lineTo(x, y + r);
        screen.lineTo(x - r, y);
        screen.fill();
      }
    }
  };

  // Drift only while someone can see it, and never against reduced motion.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let onScreen = true;
  let timer: number | undefined;
  const sync = () => {
    window.clearInterval(timer);
    timer = undefined;
    if (reducedMotion.matches || document.hidden || !onScreen) return;
    timer = window.setInterval(() => {
      time += DRIFT_PER_FRAME;
      draw();
    }, FRAME_MS);
  };

  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    sync();
  }).observe(canvas);
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
}
