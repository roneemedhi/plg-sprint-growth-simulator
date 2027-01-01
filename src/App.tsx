import { useMemo, useState } from "react";
import { Activity, GitCompare, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import { computeFunnel, compare, defaultStepNames } from "@/lib/funnel";
import { ConfigForm, type VariantConfig } from "@/components/ConfigForm";
import { FunnelChart } from "@/components/FunnelChart";
import { ComparisonPanel } from "@/components/ComparisonPanel";

const presetA: VariantConfig = {
  visitors: 12000,
  stepRates: [42, 58, 64, 28],
};

const presetB: VariantConfig = {
  visitors: 12000,
  stepRates: [48, 62, 71, 34],
};

function App() {
  const [configA, setConfigA] = useState<VariantConfig>(presetA);
  const [configB, setConfigB] = useState<VariantConfig>(presetB);

  const resultA = useMemo(
    () => computeFunnel({ ...configA, stepNames: defaultStepNames }),
    [configA],
  );
  const resultB = useMemo(
    () => computeFunnel({ ...configB, stepNames: defaultStepNames }),
    [configB],
  );

  const comparison = useMemo(
    () =>
      compare(
        resultA,
        resultB,
        Math.min(configA.visitors, configB.visitors),
      ),
    [resultA, resultB, configA.visitors, configB.visitors],
  );

  const reset = () => {
    setConfigA(presetA);
    setConfigB(presetB);
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="leading-none">
              <h1 className="text-sm font-semibold tracking-tight">PLG-Sprint</h1>
              <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                Growth Hacking Sandbox
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1.5 text-[11px] font-medium text-neutral-600 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live recalculation
            </span>
            <button
              type="button"
              data-theme-toggle
              aria-pressed="false"
              aria-label="Switch to dark theme"
              className="flex min-h-[48px] items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50"
            >
              <span data-theme-label>Dark</span>
            </button>
            <button
              onClick={reset}
              className="flex min-h-[48px] items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-6">
        {/* Deck: vertical split */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Variant A */}
          <VariantColumn
            label="Variant A"
            badge="control"
            result={resultA}
            config={configA}
            onConfigChange={setConfigA}
            accent="slate"
          />
          {/* Variant B */}
          <VariantColumn
            label="Variant B"
            badge="challenger"
            result={resultB}
            config={configB}
            onConfigChange={setConfigB}
            accent="emerald"
          />
        </div>

        {/* Comparison deck */}
        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-neutral-500" />
                <h2 className="text-sm font-semibold tracking-tight">Side-by-Side Experimentation Deck</h2>
              </div>
              <DualChart resultA={resultA} resultB={resultB} />
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-neutral-500" />
                <h2 className="text-sm font-semibold tracking-tight">Statistical Comparison</h2>
              </div>
              <ComparisonPanel
                comparison={comparison}
                convA={resultA.stepCounts[resultA.stepCounts.length - 1]}
                convB={resultB.stepCounts[resultB.stepCounts.length - 1]}
                visitors={Math.min(configA.visitors, configB.visitors)}
              />
            </div>
          </div>
        </section>

        <footer className="mt-6 pb-6 text-center text-[11px] text-neutral-400">
          PLG-Sprint Sandbox · Visitors are limited to 1,000 to 50,000 a month and step rates to 1 to 95 percent on the sliders, inside the 0 to 1,000,000 guard · No data leaves your browser
        </footer>
      </main>
    </div>
  );
}

function VariantColumn({
  label,
  badge,
  result,
  config,
  onConfigChange,
  accent,
}: {
  label: string;
  badge: string;
  result: ReturnType<typeof computeFunnel>;
  config: VariantConfig;
  onConfigChange: (c: VariantConfig) => void;
  accent: "slate" | "emerald";
}) {
  const accentDot = accent === "emerald" ? "bg-emerald-600" : "bg-neutral-900";
  const accentText = accent === "emerald" ? "text-emerald-700" : "text-neutral-900";
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${accentDot}`} />
          <h2 className="text-sm font-semibold tracking-tight">{label}</h2>
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
            {badge}
          </span>
        </div>
        <div className="flex items-center gap-3 text-right">
          <Stat label="Conv" value={`${result.totalConversion.toFixed(2)}%`} />
          <Stat label="Revenue" value={`$${result.revenue.toLocaleString()}`} />
        </div>
      </div>

      <FunnelChart
        stepCounts={result.stepCounts}
        stepNames={defaultStepNames}
        stepRates={config.stepRates}
        accent={accent}
      />

      <div className="mt-1 rounded-lg border border-neutral-100 bg-neutral-50/60 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Activity className={`h-3.5 w-3.5 ${accentText}`} />
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            A/B Testing Configuration
          </span>
        </div>
        <ConfigForm variant={label.includes("A") ? "A" : "B"} config={config} onChange={onConfigChange} accent={accent} />
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">{label}</div>
      <div className="font-mono text-sm tabular-nums text-neutral-900">{value}</div>
    </div>
  );
}

function DualChart({
  resultA,
  resultB,
}: {
  resultA: ReturnType<typeof computeFunnel>;
  resultB: ReturnType<typeof computeFunnel>;
}) {
  const max = Math.max(...resultA.stepCounts, ...resultB.stepCounts, 1);
  return (
    <div className="space-y-3">
      {defaultStepNames.map((name, i) => {
        const wA = (resultA.stepCounts[i] / max) * 100;
        const wB = (resultB.stepCounts[i] / max) * 100;
        return (
          <div key={name} className="grid grid-cols-[80px_1fr_1fr] items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              {name}
            </span>
            <div className="relative h-6 overflow-hidden rounded-md bg-neutral-100">
              <div
                className="absolute inset-y-0 left-0 rounded-md bg-neutral-900"
                style={{ width: `${Math.max(2, wA)}%` }}
              />
              <span
                className={`absolute flex items-center text-[10px] font-semibold ${wA > 22 ? "left-2 top-1/2 -translate-y-1/2 rounded bg-neutral-900 px-1 text-white" : "inset-0 text-neutral-900"}`}
                style={wA > 22 ? undefined : { paddingLeft: `calc(${Math.max(2, wA)}% + 6px)` }}
              >
                {resultA.stepCounts[i].toLocaleString()}
              </span>
            </div>
            <div className="relative h-6 overflow-hidden rounded-md bg-neutral-100">
              <div
                className="absolute inset-y-0 left-0 rounded-md bg-emerald-600"
                style={{ width: `${Math.max(2, wB)}%` }}
              />
              <span
                className={`absolute flex items-center text-[10px] font-semibold ${wB > 22 ? "left-2 top-1/2 -translate-y-1/2 rounded bg-emerald-600 px-1 text-white" : "inset-0 text-neutral-900"}`}
                style={wB > 22 ? undefined : { paddingLeft: `calc(${Math.max(2, wB)}% + 6px)` }}
              >
                {resultB.stepCounts[i].toLocaleString()}
              </span>
            </div>
          </div>
        );
      })}
      <div className="grid grid-cols-[80px_1fr_1fr] gap-2 pt-1 text-[10px] uppercase tracking-wider text-neutral-400">
        <span />
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-neutral-900" /> Variant A
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-600" /> Variant B
        </span>
      </div>
    </div>
  );
}

export default App;
