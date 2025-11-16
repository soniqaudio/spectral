import { useEffect, useRef } from 'react';

const LAYER_COUNT = 24;
const SAMPLE_POINTS = 360;

type WaveformOrbProps = {
  accentStops?: [string, string, string];
  intensity?: number;
  preset?: 'saw' | 'halo';
};

const WaveformOrb = ({
  accentStops = ['#ffffff', '#bbbbbb', '#777777'],
  intensity = 0.75,
  preset = 'saw',
}: WaveformOrbProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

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

      const t = timestamp * 0.0012;
      const width = size * 0.78;
      const left = -width / 2;
      const waveHeight = size * (preset === 'halo' ? 0.28 : 0.22);

      ctx.save();
      ctx.translate(size / 2, size / 2);

      const bg = ctx.createRadialGradient(0, 0, size * 0.15, 0, 0, size * 0.6);
      bg.addColorStop(0, '#141416');
      bg.addColorStop(1, '#030303');
      ctx.fillStyle = bg;
      ctx.fillRect(-size / 2, -size / 2, size, size);

      const strokeGradient = ctx.createLinearGradient(left, 0, left + width, 0);
      strokeGradient.addColorStop(0, accentStops[0]);
      strokeGradient.addColorStop(0.5, accentStops[1]);
      strokeGradient.addColorStop(1, accentStops[2]);

      for (let layer = 0; layer < LAYER_COUNT; layer += 1) {
        const depth = layer / (LAYER_COUNT - 1);
        const yOffset = (depth - 0.5) * size * 0.06;
        const thickness = 1.2 - depth * 0.7;
        const intensityFactor = 0.5 + intensity * 0.8;
        const amplitudeScale =
          0.5 +
          (1 - depth) * 0.45 * intensityFactor +
          Math.sin(t * (preset === 'halo' ? 0.5 : 0.8) - depth * 2.7) * 0.12;
        const phaseShift = depth * 2.2;

        ctx.beginPath();
        for (let s = 0; s < SAMPLE_POINTS; s += 1) {
          const progress = s / (SAMPLE_POINTS - 1);
          const x = left + progress * width;
          const envelope = Math.pow(Math.sin(progress * Math.PI), 0.8);
          const sawTerm = Math.sign(Math.sin(progress * Math.PI * 7 + t * 1.6));
          const haloTerm = Math.sin(progress * Math.PI * 12 + t * 3 + depth * 3) * 0.45;
          const blend = preset === 'saw' ? 1 : 0.25;
          const waveform =
            Math.sin(progress * Math.PI * 2 + t * 1.1 + phaseShift) * 0.35 +
            Math.sin(progress * Math.PI * 4 + t * 2.4 + phaseShift * 0.8) * 0.25 +
            blend * sawTerm * 0.6 +
            (preset === 'halo' ? haloTerm : 0) +
            Math.sin(progress * 60 + t * 3) * 0.04;
          const y = waveform * envelope * waveHeight * amplitudeScale + yOffset;
          if (s === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = strokeGradient;
        ctx.globalAlpha = 0.85 - depth * 0.4;
        ctx.lineWidth = Math.max(thickness, 0.35);
        ctx.stroke();

        // dotted highlights along each layer crest
        ctx.globalAlpha = 0.85 - depth * 0.35;
        for (let s = 0; s < SAMPLE_POINTS; s += 20) {
          const progress = s / (SAMPLE_POINTS - 1);
          const x = left + progress * width;
          const envelope = Math.pow(Math.sin(progress * Math.PI), 0.8);
          const sawTerm = Math.sign(Math.sin(progress * Math.PI * 7 + t * 1.6));
          const haloTerm = Math.sin(progress * Math.PI * 12 + t * 3 + depth * 3) * 0.45;
          const blend = preset === 'saw' ? 1 : 0.25;
          const waveform =
            Math.sin(progress * Math.PI * 2 + t * 1.1 + phaseShift) * 0.35 +
            Math.sin(progress * Math.PI * 4 + t * 2.4 + phaseShift * 0.8) * 0.25 +
            blend * sawTerm * 0.6 +
            (preset === 'halo' ? haloTerm : 0) +
            Math.sin(progress * 60 + t * 3) * 0.04;
          const y = waveform * envelope * waveHeight * amplitudeScale + yOffset;
          const sizePulse = 1 + (1 - depth) * 0.6 + Math.sin(t + s * 0.02) * 0.2;
          ctx.fillStyle = strokeGradient;
          ctx.beginPath();
          ctx.arc(x, y, sizePulse, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (preset === 'halo') {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = accentStops[0];
        for (let ring = 0; ring < 10; ring += 1) {
          const radius = size * 0.15 + ring * size * 0.025;
          ctx.beginPath();
          ctx.ellipse(0, 0, radius * 1.5, radius * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        for (let i = 0; i < 160; i += 1) {
          const progress = (i / 160 + t * 0.05) % 1;
          const radius = size * 0.18 + progress * size * 0.35;
          const angle = progress * Math.PI * 6 + i * 0.08;
          const x = Math.cos(angle) * radius * 0.45;
          const y = Math.sin(angle) * radius * 0.22;
          ctx.fillStyle = accentStops[i % accentStops.length];
          ctx.globalAlpha = 0.2 + progress * 0.6;
          ctx.beginPath();
          ctx.arc(x, y, 1 + (1 - progress) * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      style={{
        width: 'min(72vw, 520px)',
        height: 'min(72vw, 520px)',
        borderRadius: '36px',
        background: '#050505',
        boxShadow: '0 35px 90px rgba(0, 0, 0, 0.85)',
        overflow: 'hidden',
      }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default WaveformOrb;
