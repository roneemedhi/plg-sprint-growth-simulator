import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#171717", "#fafafa"],
  ["#171717", "#ffffff"],
  ["#525252", "#ffffff"],
  ["#525252", "#fafafa"],
  ["#065f46", "#ffffff"],
  ["#ffffff", "#047857"],
  ["#f2f4f7", "#101216"],
  ["#f2f4f7", "#1a1d23"],
  ["#b7bdc9", "#101216"],
  ["#b7bdc9", "#1a1d23"],
  ["#6ee7b7", "#1a1d23"],
  ["#0b241a", "#34d399"],
  ["#fda4af", "#1a1d23"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("plg-sprint-growth-simulator theme contrast tests passed");
