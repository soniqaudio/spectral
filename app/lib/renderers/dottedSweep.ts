import { createLinearGradient } from './utils';
import { RendererParams, SpectralRenderer } from './types';

const LINES = 18;
const POINTS = 340;

const waveform = (progress: number, depth: number, { time }: RendererParams) => {
  const base = Math.sin(progress * Math.PI * 2 + time * 1.1 + depth * 2.4) * 0.5;
  const second = Math.sin(progress * Math.PI * 5 - time * 0.8 + depth) * 0.3;
  const wriggle = Math.sin(progress * 70 + time * 4) * 0.05;
  return base + second + wriggle;
};

export const drawDottedSweep: SpectralRenderer = (ctx, size, params) => {
  const { accentStops, intensity, time, energy } = params;
  const width = size * 0.82;
  const height = size * 0.28;
  const left = -width / 2;
  const gradient = createLinearGradient(ctx, [left, 0], [left + width, 0], accentStops);
  const energyFactor = 1 + (energy?.bass ?? energy?.overall ?? 0) * 1.1;

  for (let line = 0; line < LINES; line += 1) {
    const depth = line / (LINES - 1);
    const yOffset = (depth - 0.5) * size * 0.12;
    const thickness = 1.2 - depth * 0.7;
    const amplitude = (0.5 + intensity * 0.5) * energyFactor;

    ctx.beginPath();
    for (let i = 0; i < POINTS; i += 1) {
      const progress = i / (POINTS - 1);
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.9);
      const y = waveform(progress, depth, params) * height * envelope * amplitude + yOffset;
      const x = left + progress * width;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = gradient;
    ctx.globalAlpha = 0.75 - depth * 0.35;
    ctx.lineWidth = Math.max(thickness, 0.3);
    ctx.stroke();

    ctx.globalAlpha = 0.8 - depth * 0.4;
    for (let i = 0; i < POINTS; i += 16) {
      const progress = i / (POINTS - 1);
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.9);
      const y = waveform(progress, depth, params) * height * envelope * amplitude + yOffset;
      const x = left + progress * width;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 0.9 + (1 - depth) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // median glow
  ctx.fillStyle = `${accentStops[1]}20`;
  ctx.fillRect(left, -1, width, 2);

  // floating dust
  for (let i = 0; i < 120; i += 1) {
    const progress = (i / 120 + time * 0.04) % 1;
    const x = left + progress * width;
    const y = Math.sin(progress * Math.PI * 2 + time + i) * size * 0.12;
    ctx.fillStyle = accentStops[i % accentStops.length];
    ctx.globalAlpha = 0.2 + Math.random() * 0.3;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + Math.random() * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
