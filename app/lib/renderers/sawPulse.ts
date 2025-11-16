import { createLinearGradient } from './utils';
import { RendererParams, SpectralRenderer } from './types';

const LAYER_COUNT = 24;
const SAMPLE_POINTS = 360;

const getWaveformValue = (
  progress: number,
  depth: number,
  params: RendererParams,
  phaseShift: number,
) => {
  const { intensity, time } = params;
  const saw = Math.sign(Math.sin(progress * Math.PI * 8 + time * 1.8 + depth * 0.5));
  const harmonics =
    Math.sin(progress * Math.PI * 2 + time * 1.2 + phaseShift) * 0.35 +
    Math.sin(progress * Math.PI * 5 + time * 2.6 + phaseShift * 0.6) * 0.25 +
    Math.sin(progress * Math.PI * 13 + time * 3.1) * 0.12;
  const grit = Math.sin(progress * 70 + time * 4) * 0.04;
  return harmonics + saw * 0.4 * intensity + grit;
};

export const drawSawPulse: SpectralRenderer = (ctx, size, params) => {
  const { accentStops, intensity, time, energy } = params;
  const width = size * 0.82;
  const left = -width / 2;
  const waveHeight = size * 0.22;
  const energyFactor = 1 + (energy?.bass ?? energy?.overall ?? 0) * 1.3;

  const gradient = createLinearGradient(ctx, [left, 0], [left + width, 0], accentStops);

  for (let layer = 0; layer < LAYER_COUNT; layer += 1) {
    const depth = layer / (LAYER_COUNT - 1);
    const yOffset = (depth - 0.5) * size * 0.08;
    const thickness = 1.2 - depth * 0.7;
    const amplitudeScale = (0.45 + (1 - depth) * 0.5 * (0.7 + intensity * 0.6)) * energyFactor;
    const phaseShift = depth * 2.3;

    ctx.beginPath();
    for (let i = 0; i < SAMPLE_POINTS; i += 1) {
      const progress = i / (SAMPLE_POINTS - 1);
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.8);
      const y =
        getWaveformValue(progress, depth, params, phaseShift) *
          envelope *
          waveHeight *
          amplitudeScale +
        yOffset;
      const x = left + progress * width;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = gradient;
    ctx.globalAlpha = 0.9 - depth * 0.45;
    ctx.lineWidth = Math.max(thickness, 0.35);
    ctx.stroke();

    ctx.globalAlpha = 0.8 - depth * 0.4;
    for (let i = 0; i < SAMPLE_POINTS; i += 20) {
      const progress = i / (SAMPLE_POINTS - 1);
      const envelope = Math.pow(Math.sin(progress * Math.PI), 0.8);
      const y =
        getWaveformValue(progress, depth, params, phaseShift) *
          envelope *
          waveHeight *
          amplitudeScale +
        yOffset;
      const x = left + progress * width;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + (1 - depth) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // baseline glow
  ctx.fillStyle = gradient;
  ctx.globalAlpha = 0.05;
  ctx.fillRect(left, -2, width, 4);
  ctx.globalAlpha = 1;
};
