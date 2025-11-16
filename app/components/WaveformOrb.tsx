import { useEffect, useMemo, useRef } from 'react';
import { drawSawPulse } from '../lib/renderers/sawPulse';
import { drawDottedSweep } from '../lib/renderers/dottedSweep';
import { drawMultiRibbon } from '../lib/renderers/multiRibbon';
import { drawPulseBeams } from '../lib/renderers/pulseBeams';
import { drawScatterField } from '../lib/renderers/scatterField';
import { EnergyBands, GradientStops, SpectralRenderer } from '../lib/renderers/types';

const rendererMap: Record<'saw' | 'dots' | 'ribbons' | 'beams' | 'scatter', SpectralRenderer> = {
  saw: drawSawPulse,
  dots: drawDottedSweep,
  ribbons: drawMultiRibbon,
  beams: drawPulseBeams,
  scatter: drawScatterField,
};

export type WaveformOrbProps = {
  accentStops?: GradientStops;
  intensity?: number;
  preset?: 'saw' | 'dots' | 'ribbons' | 'beams' | 'scatter';
  energyRef?: React.MutableRefObject<EnergyBands>;
};

const WaveformOrb = ({
  accentStops = ['#ffffff', '#bbbbbb', '#777777'],
  intensity = 0.75,
  preset = 'saw',
  energyRef,
}: WaveformOrbProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const renderer = useMemo(() => rendererMap[preset], [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let size = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const bounds = wrapper.getBoundingClientRect();
      size = Math.min(bounds.width, bounds.height);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    };

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(wrapper);
    resize();

    const render = (timestamp: number) => {
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      ctx.save();
      ctx.translate(size / 2, size / 2);

      const bg = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, size * 0.6);
      bg.addColorStop(0, '#141416');
      bg.addColorStop(1, '#030303');
      ctx.fillStyle = bg;
      ctx.fillRect(-size / 2, -size / 2, size, size);

      renderer(ctx, size, {
        accentStops,
        intensity,
        time: timestamp * 0.0012,
        energy: energyRef?.current,
      });

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [accentStops, intensity, renderer]);

  return (
    <div
      ref={wrapperRef}
      style={{
        width: 'min(72vw, 520px)',
        height: 'min(72vw, 520px)',
        borderRadius: '36px',
        background: '#050505',
        boxShadow: `
          0 0 0 1px rgba(255,255,255,0.06),
          0 0 40px ${accentStops[1]}20,
          0 35px 90px rgba(0, 0, 0, 0.85)
        `,
        overflow: 'hidden',
      }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default WaveformOrb;
