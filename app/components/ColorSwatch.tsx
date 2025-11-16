'use client';

import { useMemo, useState } from 'react';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

const hexToHSL = (hex: string) => {
  const sanitized = hex.replace('#', '');
  const r = parseInt(sanitized.substring(0, 2), 16) / 255;
  const g = parseInt(sanitized.substring(2, 4), 16) / 255;
  const b = parseInt(sanitized.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        break;
      case g:
        h = ((b - r) / d + 2) * 60;
        break;
      case b:
        h = ((r - g) / d + 4) * 60;
        break;
    }
  }
  return { hue: h, lightness: l };
};

const hslToHex = (hue: number, lightness: number) => {
  const s = 0.9;
  const c = (1 - Math.abs(2 * lightness - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - c / 2;
  const convert = (r: number, g: number, b: number) =>
    `#${[r, g, b]
      .map((component) => Math.round((component + m) * 255).toString(16).padStart(2, '0'))
      .join('')}`;
  if (hue < 60) return convert(c, x, 0);
  if (hue < 120) return convert(x, c, 0);
  if (hue < 180) return convert(0, c, x);
  if (hue < 240) return convert(0, x, c);
  if (hue < 300) return convert(x, 0, c);
  return convert(c, 0, x);
};

const ColorSwatch = ({ value, onChange }: { value: string; onChange: (hex: string) => void }) => {
  const { hue: initialHue, lightness: initialLight } = useMemo(() => hexToHSL(value), [value]);
  const [open, setOpen] = useState(false);
  const [hue, setHue] = useState(initialHue);
  const [lightness, setLightness] = useState(initialLight);

  const currentHex = useMemo(() => hslToHex(hue, lightness), [hue, lightness]);

  const handleChange = (h: number, l: number) => {
    setHue(h);
    setLightness(l);
    onChange(hslToHex(h, l));
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          border: '1px solid rgba(255,255,255,0.2)',
          background: value,
          cursor: 'pointer',
        }}
      />
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '110%',
            left: 0,
            zIndex: 10,
            width: '210px',
            padding: '0.75rem',
            borderRadius: '16px',
            background: 'rgba(15,15,17,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
          }}
        >
          <div
            style={{
              height: '110px',
              borderRadius: '12px',
              background: `linear-gradient(135deg, #ffffff, ${currentHex})`,
            }}
          />
          <div style={{ marginTop: '0.6rem' }}>
            <input
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => handleChange(Number(e.target.value), lightness)}
              style={{ width: '100%', accentColor: currentHex }}
            />
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(lightness * 100)}
              onChange={(e) => handleChange(hue, clamp(Number(e.target.value) / 100))}
              style={{ width: '100%', accentColor: currentHex }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorSwatch;
