import { AnimatedSlider } from "./AnimatedSlider";

export type VariantConfig = {
  visitors: number;
  stepRates: number[];
};

type Props = {
  variant: "A" | "B";
  config: VariantConfig;
  onChange: (config: VariantConfig) => void;
  accent: "slate" | "emerald";
};

const defaultStepNames = ["Signup", "Activate", "Engage", "Convert"];

export function ConfigForm({ variant, config, onChange, accent }: Props) {
  const setRate = (i: number, v: number) => {
    const next = [...config.stepRates];
    next[i] = v;
    onChange({ ...config, stepRates: next });
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Monthly Visitors
          </span>
        </div>
        <AnimatedSlider
          value={config.visitors}
          min={1000}
          max={50000}
          step={500}
          onChange={(v) => onChange({ ...config, visitors: v })}
          format={(v) => `${Math.round(v).toLocaleString()} users/mo`}
        />
      </div>

      <div className="h-px bg-neutral-100" />

      <div className="space-y-4">
        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          Funnel Step Rates
        </span>
        {defaultStepNames.map((name, i) => (
          <div key={name}>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs text-neutral-600">{name} rate</span>
            </div>
            <AnimatedSlider
              value={config.stepRates[i]}
              min={1}
              max={95}
              step={0.5}
              onChange={(v) => setRate(i, v)}
              format={(v) => `${v.toFixed(1)}%`}
            />
          </div>
        ))}
      </div>

      <div className="h-px bg-neutral-100" />

      <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Variant {variant}
        </span>
        <span
          className={`h-2 w-2 rounded-full ${accent === "emerald" ? "bg-emerald-600" : "bg-neutral-900"}`}
        />
      </div>
    </div>
  );
}
