export type GradientStops = [string, string, string];

export type EnergyBands = {
  bass: number;
  mid: number;
  treble: number;
  overall: number;
};

export type RendererParams = {
  accentStops: GradientStops;
  intensity: number; // baseline UI intensity
  time: number;
  energy?: EnergyBands;
};

export type SpectralRenderer = (
  ctx: CanvasRenderingContext2D,
  size: number,
  params: RendererParams,
) => void;
