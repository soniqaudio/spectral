import { GradientStops } from './types';

export const createLinearGradient = (
  ctx: CanvasRenderingContext2D,
  start: [number, number],
  end: [number, number],
  stops: GradientStops,
) => {
  const gradient = ctx.createLinearGradient(start[0], start[1], end[0], end[1]);
  gradient.addColorStop(0, stops[0]);
  gradient.addColorStop(0.5, stops[1]);
  gradient.addColorStop(1, stops[2]);
  return gradient;
};

export const createRadialGradient = (
  ctx: CanvasRenderingContext2D,
  innerRadius: number,
  outerRadius: number,
  stops: GradientStops,
) => {
  const gradient = ctx.createRadialGradient(0, 0, innerRadius, 0, 0, outerRadius);
  gradient.addColorStop(0, `${stops[0]}cc`);
  gradient.addColorStop(0.4, `${stops[1]}80`);
  gradient.addColorStop(1, `${stops[2]}00`);
  return gradient;
};
