import { createLinearGradient } from './utils';
import { RendererParams, SpectralRenderer } from './types';

const SAMPLE_POINTS = 320;

const waveform = (progress: number, { intensity, time }: RendererParams) => {
  const base = Math.sin(progress * Math.PI * 2 + time * 1.3) * 0.4;
  const high = Math.sin(progress * Math.PI * 10 - time * 0.8) * 0.2;
  return (base + high) * (0.7 + intensity * 0.4);
};

export const drawPulseBeams: SpectralRenderer = (ctx, size, params) => {
  const { accentStops, energy } = params;
  const width = size * 0.82;
  const left = -width / 2;
  const baseHeight = size * (0.16 + (energy?.bass ?? energy?.overall ?? 0) * 0.32);
  const gradient = createLinearGradient(ctx, [left, 0], [left + width, 0], accentStops);

  ctx.strokeStyle = gradient;
  ctx.fillStyle = gradient;

  for (let i = 0; i < SAMPLE_POINTS; i += 2) {
    const progress = i / (SAMPLE_POINTS - 1);
    const x = left + progress * width;
    const y = waveform(progress, params);
    const beamHeight = baseHeight * y;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, -beamHeight);
    ctx.lineTo(x, beamHeight);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // top contour line
  ctx.beginPath();
  for (let i = 0; i < SAMPLE_POINTS; i += 1) {
    const progress = i / (SAMPLE_POINTS - 1);
    const x = left + progress * width;
    const y = -waveform(progress, params) * baseHeight;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // mirrored bottom line
  ctx.beginPath();
  for (let i = 0; i < SAMPLE_POINTS; i += 1) {
    const progress = i / (SAMPLE_POINTS - 1);
    const x = left + progress * width;
    const y = waveform(progress, params) * baseHeight;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // scatter glow
  for (let i = 0; i < 140; i += 1) {
    const progress = (i / 140 + params.time * 0.05) % 1;
    const x = left + progress * width;
    const y = waveform(progress, params) * baseHeight * 1.2;
    ctx.globalAlpha = 0.2 + Math.random() * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + Math.random(), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
