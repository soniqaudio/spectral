'use client';

import { useRef, useState } from 'react';
import WaveformOrb from './components/WaveformOrb';

const presets = [
  { label: 'Saw Pulse', value: 'saw' },
  { label: 'Dotted Sweep', value: 'dots' },
  { label: 'Multi Ribbon', value: 'ribbons' },
  { label: 'Pulse Beams', value: 'beams' },
  { label: 'Scatter Field', value: 'scatter' },
] as const;

const Page = () => {
  const [accentStops, setAccentStops] = useState<[string, string, string]>([
    '#ffffff',
    '#dcdcdc',
    '#7b7b7b',
  ]);
  const [preset, setPreset] = useState<(typeof presets)[number]['value']>('saw');
  const [intensity, setIntensity] = useState(0.75);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '1.5rem',
          width: 'min(92vw, 960px)',
          maxWidth: '960px',
        }}
      >
        <aside
          style={{
            width: '240px',
            borderRadius: '24px',
            padding: '1.5rem',
            background: 'rgba(10,10,12,0.7)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            border: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            style={{ display: 'none' }}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                alert(`Pretending to import: ${file.name}`);
                event.target.value = '';
              }
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '0.85rem 1.1rem',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.25)',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))',
              color: '#f6f6f6',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Import Audio
          </button>

          <div>
            <p
              style={{
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                fontSize: '0.7rem',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: '0.35rem',
              }}
            >
              Color Accent
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.5rem',
              }}
            >
              {accentStops.map((stop, idx) => (
                <input
                  key={idx}
                  type="color"
                  value={stop}
                  onChange={(event) => {
                    const next = [...accentStops] as [string, string, string];
                    next[idx] = event.target.value;
                    setAccentStops(next);
                  }}
                  style={{
                    width: '100%',
                    height: '42px',
                    borderRadius: '14px',
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <p
              style={{
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                fontSize: '0.7rem',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: '0.35rem',
              }}
            >
              Shape Presets
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {presets.map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => setPreset(value)}
                  style={{
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '14px',
                    padding: '0.65rem 0.9rem',
                    textAlign: 'left',
                    background:
                      preset === value
                        ? 'rgba(255,255,255,0.08)'
                        : 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.04))',
                    color: 'rgba(255,255,255,0.8)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p
              style={{
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                fontSize: '0.7rem',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: '0.35rem',
              }}
            >
              Intensity
            </p>
            <input
              type="range"
              min={0.4}
              max={1}
              step={0.01}
              value={intensity}
              onChange={(event) => setIntensity(Number(event.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        </aside>

        <WaveformOrb accentStops={accentStops} preset={preset} intensity={intensity} />
      </div>
    </main>
  );
};

export default Page;
