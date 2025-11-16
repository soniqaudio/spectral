'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const hexToHSL = (hex: string) => {
  const sanitized = hex.replace('#', '');
  const r = parseInt(sanitized.substring(0, 2), 16) / 255;
  const g = parseInt(sanitized.substring(2, 4), 16) / 255;
  const b = parseInt(sanitized.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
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
  return { h, s, l };
};

const hslToHex = (h: number, l: number) => {
  const s = 0.9;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const convert = (r: number, g: number, b: number) =>
    `#${[r, g, b]
      .map((component) => Math.round((component + m) * 255).toString(16).padStart(2, '0'))
      .join('')}`;
  if (h < 60) return convert(c, x, 0);
  if (h < 120) return convert(x, c, 0);
  if (h < 180) return convert(0, c, x);
  if (h < 240) return convert(0, x, c);
  if (h < 300) return convert(x, 0, c);
  return convert(c, 0, x);
};

interface ColorSwatchProps {
  value: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (hex: string) => void;
}

const ColorSwatch = ({ value, isOpen, onOpen, onClose, onChange }: ColorSwatchProps) => {
  const { h, s, l } = useMemo(() => hexToHSL(value), [value]);
  const [hue, setHue] = useState(h);
  const [saturation, setSaturation] = useState(s);
  const [lightness, setLightness] = useState(l);
  const gradientRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHue(h);
    setSaturation(s);
    setLightness(l);
  }, [h, s, l, isOpen]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (gradientRef.current && !gradientRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);

  const currentHex = hslToHex(hue, lightness);

  const updateHue = (value: number) => {
    setHue(value);
    onChange(hslToHex(value, lightness));
  };

  const updateLightness = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setLightness(next);
    onChange(hslToHex(hue, next));
  };

  const handleGradientPointer = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    // X controls saturation (0 to 1), Y controls lightness (1 to 0)
    const newSaturation = x;
    const newLightness = 1 - y;

    // Convert HSL to hex with variable saturation
    const s = newSaturation;
    const l = newLightness;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const xVal = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = xVal; b = 0; }
    else if (hue < 120) { r = xVal; g = c; b = 0; }
    else if (hue < 180) { r = 0; g = c; b = xVal; }
    else if (hue < 240) { r = 0; g = xVal; b = c; }
    else if (hue < 300) { r = xVal; g = 0; b = c; }
    else { r = c; g = 0; b = xVal; }

    const toHex = (val: number) => Math.round((val + m) * 255).toString(16).padStart(2, '0');
    const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;

    setSaturation(newSaturation);
    setLightness(newLightness);
    onChange(hex);
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => {
          if (isOpen) onClose();
          else onOpen();
        }}
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          border: '1px solid rgba(255,255,255,0.2)',
          background: value,
          cursor: 'pointer',
        }}
      />
      {isOpen && (
        <div
          ref={gradientRef}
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
            onClick={handleGradientPointer}
            style={{
              position: 'relative',
              height: '110px',
              borderRadius: '12px',
              background: `
                linear-gradient(180deg, transparent, #000),
                linear-gradient(90deg, #fff, hsl(${hue}, 100%, 50%))
              `,
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: `${saturation * 100}%`,
                top: `${(1 - lightness) * 100}%`,
                width: '14px',
                height: '14px',
                border: '2px solid white',
                borderRadius: '50%',
                boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.3)',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
            />
          </div>
          <div
            style={{
              marginTop: '0.6rem',
              position: 'relative',
              height: '24px',
              borderRadius: '8px',
              background: `linear-gradient(90deg,
                hsl(0, 90%, 50%),
                hsl(60, 90%, 50%),
                hsl(120, 90%, 50%),
                hsl(180, 90%, 50%),
                hsl(240, 90%, 50%),
                hsl(300, 90%, 50%),
                hsl(360, 90%, 50%)
              )`,
            }}
          >
            <input
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => updateHue(Number(e.target.value))}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                margin: 0,
                opacity: 0,
                cursor: 'pointer',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${(hue / 360) * 100}%`,
                top: '50%',
                width: '16px',
                height: '16px',
                border: '2px solid white',
                borderRadius: '50%',
                boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.3)',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                background: currentHex,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorSwatch;
