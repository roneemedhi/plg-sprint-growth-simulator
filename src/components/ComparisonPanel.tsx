import { useEffect, useState } from "react";
import type { Comparison } from "@/lib/funnel";

type Props = {
  comparison: Comparison;
  convA: number;
  convB: number;
  visitors: number;
};

export function ComparisonPanel({ comparison, convA, convB, visitors }: Props) {
  const [shown, setShown] = useState(comparison);

  useEffect(() => {
    const start = performance.now();
    const from = { ...shown };
    const to = { ...comparison };
    let raf = 0;
    const keys = ["conversionLiftPct", "revenueLiftPct", "zScore", "pValue", "confidence", "power", "conversionDeltaPct"] as const;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const eased = 1 - Math.pow(1 - t, 3);
      const out = { ...to };
      for (const k of keys) {
        (out[k] as number) = (from[k] as number) + ((to[k] as number) - (from[k] as number)) * eased;
      }
      setShown(out);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparison]);

  const verdictColor =
    comparison.verdict === "Variant B wins"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : comparison.verdict === "Variant A wins"
        ? "text-neutral-800 bg-neutral-100 border-neutral-200"
        : "text-neutral-500 bg-neutral-50 border-neutral-200";

  const liftPositive = shown.conversionLiftPct >= 0;

  return (
    <div className="space-y-4">
      <div className={`flex items-center justify-between rounded-lg border px-4 py-3 ${verdictColor}`}>
        <span className="text-[11px] font-medium uppercase tracking-wider opacity-70">Verdict</span>
        <span className="font-mono text-sm font-semibold">{comparison.verdict}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Metric
          label="Conversion Lift"
          value={`${liftPositive ? "+" : ""}${shown.conversionLiftPct.toFixed(2)}%`}
          tone={liftPositive ? "pos" : "neg"}
        />
        <Metric
          label="Revenue Lift"
          value={`${shown.revenueLiftPct >= 0 ? "+" : ""}${shown.revenueLiftPct.toFixed(2)}%`}
          tone={shown.revenueLiftPct >= 0 ? "pos" : "neg"}
        />
        <Metric label="Conv. Delta" value={`${shown.conversionDeltaPct.toFixed(3)}pp`} />
        <Metric
          label="Visitor Delta"
          value={`${shown.visitorDelta >= 0 ? "+" : ""}${shown.visitorDelta.toLocaleString()}`}
          tone={shown.visitorDelta >= 0 ? "pos" : "neg"}
        />
        <Metric label="Z-Score" value={shown.zScore.toFixed(3)} />
        <Metric label="P-Value" value={shown.pValue.toFixed(4)} />
        <Metric
          label="Confidence"
          value={`${shown.confidence.toFixed(1)}%`}
          tone={shown.confidence >= 95 ? "pos" : "default"}
        />
        <Metric label="Stat. Power" value={`${shown.power.toFixed(1)}%`} />
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Head-to-head
          </span>
          <span className="text-[11px] text-neutral-400">n = {visitors.toLocaleString()} each</span>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-900" />
              Variant A
            </span>
            <span className="font-mono tabular-nums">{Math.round(convA).toLocaleString()} conv.</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Variant B
            </span>
            <span className="font-mono tabular-nums">{Math.round(convB).toLocaleString()} conv.</span>
          </div>
        </div>
        <div className="mt-4">
          <SignificanceBar z={shown.zScore} />
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "pos" | "neg";
}) {
  const toneClass =
    tone === "pos"
      ? "text-emerald-700"
      : tone === "neg"
        ? "text-rose-600"
        : "text-neutral-900";
  return (
    <div className="rounded-lg border border-neutral-100 bg-neutral-50/50 px-3 py-2.5">
      <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">{label}</div>
      <div className={`mt-0.5 font-mono text-sm tabular-nums ${toneClass}`}>{value}</div>
    </div>
  );
}

function SignificanceBar({ z }: { z: number }) {
  const clamped = Math.max(-4, Math.min(4, z));
  const pct = 50 + (clamped / 4) * 50;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-400">
        <span>A ←</span>
        <span>Significance</span>
        <span>→ B</span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-neutral-200 via-neutral-100 to-emerald-100">
        <div
          className={`absolute top-1/2 h-3.5 w-1 -translate-y-1/2 rounded-full ${
            z >= 1.96 ? "bg-emerald-600" : z <= -1.96 ? "bg-neutral-900" : "bg-neutral-400"
          }`}
          style={{ left: `${pct}%` }}
        />
        <div className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-neutral-300" />
      </div>
    </div>
  );
}
