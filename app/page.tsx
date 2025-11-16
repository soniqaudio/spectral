'use client';

import { useRef, useState } from 'react';
import WaveformOrb from './components/WaveformOrb';
import useAudioAnalyser from './hooks/useAudioAnalyser';
import ColorSwatch from './components/ColorSwatch';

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
  const [openSwatch, setOpenSwatch] = useState<number | null>(null);
  const { audioRef, loadFile, togglePlayback, isPlaying, fileName, energyRef } = useAudioAnalyser();

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: `
          radial-gradient(circle at 20% 20%, ${accentStops[1]}18, transparent 40%),
          radial-gradient(circle at 80% 30%, ${accentStops[1]}15, transparent 45%),
          radial-gradient(circle at 50% 70%, ${accentStops[1]}12, transparent 50%),
          radial-gradient(circle at 10% 80%, ${accentStops[1]}10, transparent 35%),
          #000
        `,
        transition: 'background 0.6s ease',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '1.5rem',
          width: 'min(96vw, 1200px)',
          maxWidth: '1200px',
          alignItems: 'center',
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
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (file) {
                await loadFile(file);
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
          <button
            onClick={togglePlayback}
            style={{
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: isPlaying
                ? 'rgba(255,255,255,0.1)'
                : 'linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.05))',
              color: 'rgba(255,255,255,0.8)',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          {fileName && (
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>
              Loaded: {fileName}
            </p>
          )}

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
                <ColorSwatch
                  key={idx}
                  value={stop}
                  isOpen={openSwatch === idx}
                  onOpen={() => setOpenSwatch(idx)}
                  onClose={() => setOpenSwatch(null)}
                  onChange={(hex) => {
                    const next = [...accentStops] as [string, string, string];
                    next[idx] = hex;
                    setAccentStops(next);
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
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px',
                    padding: '0.65rem 0.9rem',
                    textAlign: 'left',
                    background:
                      preset === value
                        ? `linear-gradient(135deg, ${accentStops[1]}33, ${accentStops[1]}11)`
                        : 'linear-gradient(135deg, rgba(255,255,255,0.01), rgba(255,255,255,0.04))',
                    color: 'rgba(255,255,255,0.82)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'background 0.2s ease',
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
              style={{ width: '100%', accentColor: accentStops[1] }}
            />
          </div>
        </aside>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 'min(70vw, 640px)' }}>
            <WaveformOrb
              accentStops={accentStops}
              preset={preset}
              intensity={intensity}
              energyRef={energyRef}
            />
          </div>
        </div>
      </div>
      <audio ref={audioRef} hidden />
    </main>
  );
};

export default Page;
