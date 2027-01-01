import { useEffect, useState } from "react";

type StepDatum = { name: string; count: number; rate: number };

type Props = {
  stepCounts: number[];
  stepNames: string[];
  stepRates: number[];
  accent: "slate" | "emerald";
};

const accentMap = {
  slate: { bar: "bg-neutral-900", text: "text-neutral-900", soft: "bg-neutral-100", border: "border-neutral-900" },
  emerald: { bar: "bg-emerald-600", text: "text-emerald-700", soft: "bg-emerald-50", border: "border-emerald-600" },
};

export function FunnelChart({ stepCounts, stepNames, stepRates, accent }: Props) {
  const [rendered, setRendered] = useState<number[]>(stepCounts);
  const colors = accentMap[accent];

  useEffect(() => {
    const start = performance.now();
    const from = [...rendered];
    const to = [...stepCounts];
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 480);
      const eased = 1 - Math.pow(1 - t, 3);
      setRendered(from.map((f, i) => f + (to[i] - f) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepCounts.join(",")]);

  const max = Math.max(...stepCounts, 1);
  const steps: StepDatum[] = stepNames.map((name, i) => ({
    name,
    count: rendered[i],
    rate: stepRates[i - 1] ?? 100,
  }));

  return (
    <div className="space-y-3">
      {steps.map((step, i) => {
        const widthPct = (step.count / max) * 100;
        const dropPct = i > 0 ? stepRates[i - 1] : 100;
        const lost = i > 0 ? rendered[i - 1] - step.count : 0;
        return (
          <div key={step.name} className="group">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                {step.name}
              </span>
              <span className="font-mono text-sm tabular-nums text-neutral-900">
                {Math.round(step.count).toLocaleString()}
              </span>
            </div>
            <div className="relative h-7 w-full overflow-hidden rounded-md bg-neutral-100">
              <div
                className={`absolute inset-y-0 left-0 rounded-md ${colors.bar} transition-none`}
                style={{ width: `${Math.max(2, widthPct)}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-2.5">
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${widthPct > 14 ? `text-white ${colors.bar} rounded px-1` : "text-neutral-900"}`} style={widthPct > 14 ? undefined : { marginLeft: `calc(${Math.max(2, widthPct)}% + 2px)` }}>
                  {widthPct.toFixed(0)}%
                </span>
              </div>
            </div>
            {i > 0 && (
              <div className="mt-1 flex items-center justify-between text-[10px] text-neutral-400">
                <span>{dropPct.toFixed(1)}% pass-through</span>
                <span className="font-mono">−{Math.round(lost).toLocaleString()} dropped</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
