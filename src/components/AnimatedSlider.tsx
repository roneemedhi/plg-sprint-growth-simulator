import { useEffect, useState } from "react";

type Props = {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
};

export function AnimatedSlider({ value, min, max, step = 1, onChange, format }: Props) {
  const [display, setDisplay] = useState(value);
  const [display2, setDisplay2] = useState(value);

  useEffect(() => {
    const start = performance.now();
    const from = display;
    const to = value;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 380);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    const start = performance.now();
    const from = display2;
    const to = value;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 520);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay2(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const pct = Math.min(100, Math.max(0, ((display - min) / (max - min)) * 100));
  const fmt = format ?? ((v: number) => v.toFixed(0));

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[11px] tracking-wider uppercase text-neutral-500">
          {fmt(display2)}
        </span>
      </div>
      <div className="relative flex h-12 items-center">
        <div className="relative h-1.5 w-full rounded-full bg-neutral-200">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-neutral-900 transition-none"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-neutral-900 shadow-md"
          style={{ left: `${pct}%` }}
        />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-12 w-full cursor-pointer opacity-0" aria-label="Slider value"
        />
      </div>
    </div>
  );
}
