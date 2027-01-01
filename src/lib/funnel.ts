export type FunnelConfig = {
  visitors: number;
  stepRates: number[];
  stepNames: string[];
};

export type FunnelResult = {
  stepCounts: number[];
  stepRates: number[];
  totalConversion: number;
  revenue: number;
  aov: number;
};

const stepNames = ["Visit", "Signup", "Activate", "Engage", "Convert"];

export const defaultStepNames = stepNames;

// Numeric guard: visitors limited to 0 to 1,000,000 and step rates to
// 0 to 100 percent in this planner, limits explained beside the sliders.
export const MAX_INPUT = 1000000;
export function clampNumber(value: number, min = 0, max = MAX_INPUT): number {
  const n = Number(value);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}
export function sanitizeConfig(config: FunnelConfig): { config: FunnelConfig; notes: string[] } {
  const notes: string[] = [];
  const rawVisitors = Number(config && config.visitors);
  const visitors = clampNumber(rawVisitors, 0, MAX_INPUT);
  if (!Number.isFinite(rawVisitors) || rawVisitors !== visitors)
    notes.push(`Visitors were limited to ${visitors} (allowed 0 to 1,000,000 in this planner).`);
  const stepRates = (Array.isArray(config && config.stepRates) ? config.stepRates : []).map((rate) => {
    const raw = Number(rate);
    const used = clampNumber(raw, 0, 100);
    if (!Number.isFinite(raw) || raw !== used)
      notes.push(`A step rate was limited to ${used} percent (allowed 0 to 100 in this planner).`);
    return used;
  });
  return { config: { visitors, stepRates, stepNames: config.stepNames }, notes };
}

export function computeFunnel(input: FunnelConfig): FunnelResult {
  const { config } = sanitizeConfig(input);
  const counts: number[] = [config.visitors];
  for (let i = 0; i < config.stepRates.length; i++) {
    const prev = counts[i];
    counts.push(Math.round(prev * (config.stepRates[i] / 100)));
  }
  const stepRates = config.stepRates;
  const totalConversion = config.visitors > 0 ? (counts[counts.length - 1] / config.visitors) * 100 : 0;
  const aov = 49;
  const revenue = counts[counts.length - 1] * aov;
  return { stepCounts: counts, stepRates, totalConversion, revenue, aov };
}

export type Variant = "A" | "B";

export type Comparison = {
  conversionLiftPct: number;
  revenueLiftPct: number;
  visitorDelta: number;
  conversionDeltaPct: number;
  zScore: number;
  pValue: number;
  isSignificant: boolean;
  confidence: number;
  power: number;
  verdict: "Variant A wins" | "Variant B wins" | "Inconclusive" | "Dead heat";
};

function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-x * x);
  return x >= 0 ? y : -y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.sqrt(2)));
}

export function compare(a: FunnelResult, b: FunnelResult, rawVisitors: number): Comparison {
  const visitors = Math.max(1, clampNumber(rawVisitors, 0, MAX_INPUT));
  const convA = a.stepCounts[a.stepCounts.length - 1];
  const convB = b.stepCounts[b.stepCounts.length - 1];
  const rateA = convA / visitors;
  const rateB = convB / visitors;
  const pooled = (convA + convB) / (visitors * 2);
  const se = Math.sqrt(Math.max(2e-9, pooled * (1 - pooled) * (2 / visitors)));
  const zScore = se > 0 ? (rateB - rateA) / se : 0;
  const pValue = 2 * (1 - normalCdf(Math.abs(zScore)));
  const confidence = Math.min(99.99, (1 - pValue) * 100);

  const seA = Math.sqrt((rateA * (1 - rateA)) / Math.max(1, visitors));
  const seB = Math.sqrt((rateB * (1 - rateB)) / Math.max(1, visitors));
  const seDiff = Math.sqrt(seA * seA + seB * seB);
  const z90 = 1.645;
  const powerRate = Math.abs(rateB - rateA);
  const power = seDiff > 0 ? normalCdf(powerRate / seDiff - z90) * 100 : 0;

  const conversionLiftPct = rateA > 0 ? ((rateB - rateA) / rateA) * 100 : 0;
  const revenueLiftPct = a.revenue > 0 ? ((b.revenue - a.revenue) / a.revenue) * 100 : 0;
  const conversionDeltaPct = (rateB - rateA) * 100;
  const visitorDelta = convB - convA;
  const isSignificant = pValue < 0.05 && Math.abs(zScore) >= 1.96;

  let verdict: Comparison["verdict"] = "Inconclusive";
  if (isSignificant) {
    if (convB > convA) verdict = "Variant B wins";
    else if (convA > convB) verdict = "Variant A wins";
    else verdict = "Dead heat";
  } else if (Math.abs(zScore) < 0.05) {
    verdict = "Dead heat";
  }

  return {
    conversionLiftPct,
    revenueLiftPct,
    visitorDelta,
    conversionDeltaPct,
    zScore,
    pValue,
    isSignificant,
    confidence,
    power,
    verdict,
  };
}
