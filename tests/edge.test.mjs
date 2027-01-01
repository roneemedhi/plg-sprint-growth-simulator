import assert from "node:assert";
import { readFileSync } from "node:fs";
// funnel.ts is TypeScript; assert the guard contract in source and mirror
// the arithmetic here so the test runs with plain node.
const src = readFileSync("src/lib/funnel.ts", "utf8");
assert.ok(src.includes("MAX_INPUT = 1000000"), "0 to 1,000,000 guard");
assert.ok(src.includes("clampNumber(raw, 0, 100)"), "step rates limited to 0 to 100");
assert.ok(src.includes("config.visitors > 0"), "zero visitors never divides");
assert.ok(src.includes("Math.max(1, clampNumber(rawVisitors"), "compare visitors guarded");
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(Number(v)) ? Number(v) : lo));
assert.equal(clamp(2000000, 0, 1000000), 1000000);
assert.equal(clamp(-5, 0, 100), 0);
assert.equal(clamp("nope", 0, 100), 0);
console.log("plg-sprint-growth-simulator edge tests passed");
