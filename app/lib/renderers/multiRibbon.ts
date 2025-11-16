import { createLinearGradient } from './utils';
import { SpectralRenderer } from './types';

const BANDS = 5;
const POINTS = 320;

const laneWave = (progress: number, lane: number, time: number) => {
  const base = Math.sin(progress * Math.PI * 3 + time * 1.2 + lane) * 0.5;
  const over = Math.sin(progress * Math.PI * 8 - time * 0.9 + lane * 0.4) * 0.3;
  return base + over;
};

export const drawMultiRibbon: SpectralRenderer = (ctx, size, params) => {
  const { accentStops, intensity, time, energy } = params;
  const width = size * 0.86;
  const height = size * 0.35;
  const left = -width / 2;
  const gradient = createLinearGradient(ctx, [left, 0], [left + width, 0], accentStops);
  const energyFactor = 1 + (energy?.bass ?? energy?.overall ?? 0) * 1.4;

  for (let band = 0; band < BANDS; band += 1) {
    const offset = (band - (BANDS - 1) / 2) * size * 0.07;
    const thickness = 1.4 - band * 0.2;
    const amplitude = (0.7 + (1 - band / BANDS) * 0.5 * intensity) * energyFactor;

    ctx.beginPath();
    for (let i = 0; i < POINTS; i += 1) {
      const progress = i / (POINTS - 1);
      const x = left + progress * width;
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.9);
      const y = laneWave(progress, band, time) * height * envelope * amplitude + offset;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = gradient;
    ctx.globalAlpha = 0.8 - band * 0.15;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // overlay dots on central band
  const central = Math.floor(BANDS / 2);
  for (let i = 0; i < POINTS; i += 12) {
    const progress = i / (POINTS - 1);
    const x = left + progress * width;
    const envelope = Math.pow(Math.sin(progress * Math.PI), 0.9);
    const y = laneWave(progress, central, time) * height * envelope * (0.8 + intensity * 0.2);
    ctx.fillStyle = accentStops[i % accentStops.length];
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
