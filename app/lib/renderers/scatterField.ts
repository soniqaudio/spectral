import { createLinearGradient } from './utils';
import { RendererParams, SpectralRenderer } from './types';

const LANES = 12;
const SEGMENTS = 320;

const waveform = (progress: number, lane: number, { time, intensity }: RendererParams) => {
  const base = Math.sin(progress * Math.PI * 2 + time * 1.2 + lane * 0.5) * 0.45;
  const wobble = Math.sin(progress * Math.PI * 6 - time * 0.9 + lane) * 0.2;
  return (base + wobble) * (0.6 + intensity * 0.4);
};

export const drawScatterField: SpectralRenderer = (ctx, size, params) => {
  const { accentStops, energy } = params;
  const width = size * 0.86;
  const left = -width / 2;
  const height = size * 0.3;
  const gradient = createLinearGradient(ctx, [left, 0], [left + width, 0], accentStops);
  const energyFactor = 1 + (energy?.bass ?? energy?.overall ?? 0) * 1.2;

  for (let lane = 0; lane < LANES; lane += 1) {
    const offset = (lane - (LANES - 1) / 2) * size * 0.05;
    ctx.beginPath();
    for (let i = 0; i <= SEGMENTS; i += 1) {
      const progress = i / SEGMENTS;
      const x = left + progress * width;
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.85);
      const y = waveform(progress, lane, params) * height * envelope * energyFactor + offset;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = gradient;
    ctx.globalAlpha = 0.55 - lane * 0.03;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.globalAlpha = 0.45 - lane * 0.02;
    for (let i = 0; i <= SEGMENTS; i += 20) {
      const progress = i / SEGMENTS;
      const x = left + progress * width;
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.85);
      const y = waveform(progress, lane, params) * height * envelope * energyFactor + offset;
      ctx.fillStyle = accentStops[(lane + i) % accentStops.length];
      ctx.beginPath();
      ctx.arc(x, y, 0.7 + envelope * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
};
