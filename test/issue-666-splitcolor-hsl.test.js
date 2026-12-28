/**
 * Regression test for https://github.com/greensock/GSAP/issues/666
 * splitColor('#rrggbbaa', true) must return HSL/HSLA, not RGBA.
 */
import { gsap } from "../esm/index.js";

const { splitColor } = gsap.utils;

function assert(condition, message) {
  if (!condition) {
    console.error("FAIL:", message);
    process.exit(1);
  }
}

function assertArrayClose(actual, expected, label) {
  if (actual.length !== expected.length) {
    console.error(`FAIL: ${label} — length ${actual.length} !== ${expected.length}`);
    process.exit(1);
  }
  for (let i = 0; i < expected.length; i++) {
    if (Math.abs(actual[i] - expected[i]) > 0.01) {
      console.error(
        `FAIL: ${label} — got [${actual.join(", ")}], expected [${expected.join(", ")}]`
      );
      process.exit(1);
    }
  }
}

// 6-digit and rgba paths already respect toHSL
assertArrayClose(splitColor("#ff0000", true), [0, 100, 50], 'splitColor("#ff0000", true)');
assertArrayClose(
  splitColor("rgba(255,0,0,.5)", true),
  [0, 100, 50, 0.5],
  'splitColor("rgba(255,0,0,.5)", true)'
);

// 8-digit and 4-digit hex must convert to HSL/HSLA (issue #666)
assertArrayClose(
  splitColor("#ff000080", true),
  [0, 100, 50, 128 / 255],
  'splitColor("#ff000080", true)'
);
assertArrayClose(
  splitColor("#f008", true),
  [0, 100, 50, 136 / 255],
  'splitColor("#f008", true)'
);

// Tween midpoint must stay red, not wander through wrong hue
const o = { c: "hsl(0,100%,50%)" };
gsap
  .to(o, { c: "#ff000080", duration: 1, ease: "none", paused: true })
  .progress(0.5);

const m = o.c.match(/hsla?\(\s*([\d.]+),\s*([\d.]+)%?,\s*([\d.]+)%?(?:,\s*([\d.]+))?\s*\)/i);
assert(m, `tween midpoint should be hsl/hsla, got: ${o.c}`);
assertArrayClose(
  [+m[1], +m[2], +m[3], m[4] != null ? +m[4] : 1],
  [0, 100, 50, 0.75],
  "tween hsl(0,100%,50%) -> #ff000080 at 50%"
);

console.log("PASS: issue-666-splitcolor-hsl");