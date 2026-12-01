import React, { useCallback, useEffect, useRef, useState } from 'react';

interface PickrColorControlProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  presets?: string[];
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function hsvToHex(h: number, s: number, v: number): string {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

const DEFAULT_SWATCHES = [
  '#FAF8F5',
  '#FFFFFF',
  '#1C1917',
  '#2C2520',
  '#A84B2B',
  '#1E3A5F',
  '#14533C',
  '#C89B54',
  '#883C52',
  '#121212',
];

export const PickrColorControl: React.FC<PickrColorControlProps> = ({
  label,
  value,
  onChange,
  presets = DEFAULT_SWATCHES,
}) => {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState(value);
  const areaRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHsv(hexToHsv(value));
    setHexInput(value.toUpperCase());
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, [open]);

  const pickFromArea = useCallback(
    (clientX: number, clientY: number) => {
      const rect = areaRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
      const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
      const s = Math.round((x / rect.width) * 100);
      const v = Math.round(100 - (y / rect.height) * 100);
      const next = { ...hsv, s, v };
      setHsv(next);
      onChange(hsvToHex(next.h, next.s, next.v));
    },
    [hsv, onChange]
  );

  const handleAreaPointerDown = (e: React.PointerEvent) => {
    pickFromArea(e.clientX, e.clientY);
    const onMove = (ev: PointerEvent) => pickFromArea(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex items-center justify-between gap-2 py-1.5">
        <span className="text-xs font-medium text-stone-700 dark:text-stone-300 truncate">
          {label}
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:border-stone-400 dark:hover:border-stone-500 transition-colors shrink-0"
        >
          <span
            className="w-4 h-4 rounded-sm border border-black/15 dark:border-white/20 shrink-0"
            style={{ backgroundColor: value }}
          />
          <span className="text-[11px] font-mono tabular-nums text-stone-700 dark:text-stone-200">
            {value.toUpperCase()}
          </span>
        </button>
      </div>

      {open && (
        <div className="mt-1.5 z-50 w-full rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-3 shadow-xl">
          <div
            ref={areaRef}
            onPointerDown={handleAreaPointerDown}
            className="relative w-full h-32 rounded-md cursor-crosshair overflow-hidden mb-2.5 border border-stone-200 dark:border-stone-700 touch-none"
            style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
            <div
              className="absolute w-3.5 h-3.5 -ml-1.5 -mt-1.5 rounded-full border-2 border-white shadow"
              style={{
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                backgroundColor: value,
              }}
            />
          </div>

          <input
            type="range"
            min={0}
            max={359}
            value={hsv.h}
            onChange={(e) => {
              const h = Number(e.target.value);
              const next = { ...hsv, h };
              setHsv(next);
              onChange(hsvToHex(next.h, next.s, next.v));
            }}
            className="w-full h-2.5 rounded-full appearance-none cursor-pointer mb-2.5"
            style={{
              background:
                'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
            }}
          />

          <div className="flex items-center gap-2 mb-2.5">
            <input
              type="text"
              value={hexInput}
              dir="ltr"
              onChange={(e) => {
                const val = e.target.value;
                setHexInput(val);
                if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                  onChange(val.toUpperCase());
                }
              }}
              className="w-full px-2 py-1 text-xs font-mono border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 rounded-md focus:outline-none focus:border-stone-500"
            />
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {presets.map((sw) => (
              <button
                key={sw}
                type="button"
                onClick={() => onChange(sw)}
                className="h-6 rounded border border-black/15 dark:border-white/20 transition-transform hover:scale-105"
                style={{ backgroundColor: sw }}
                title={sw}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
