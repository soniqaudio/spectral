export type GradientStops = [string, string, string];

export type RendererParams = {
  accentStops: GradientStops;
  intensity: number; // 0-1 normalized
  time: number; // seconds
};

export type SpectralRenderer = (
  ctx: CanvasRenderingContext2D,
  size: number,
  params: RendererParams,
) => void;
