/*!
 * Regression tests for https://github.com/greensock/GSAP/issues/665
 * Run: node test/utils-random-issue-665.js
 */
const assert = require("assert");
const { gsap } = require("../dist/gsap.js");
const { random, snap } = gsap.utils;

function withRandom(value, fn) {
	const saved = Math.random;
	Math.random = () => value;
	try {
		return fn();
	} finally {
		Math.random = saved;
	}
}

function valuesSeenOverDraws(args, draws) {
	const set = new Set();
	for (let i = 0; i < draws; i++) {
		set.add(random(...args));
	}
	return set;
}

// Deterministic draw from the issue: must not return below min (-0.3).
assert.strictEqual(
	withRandom(0.05, () => random(-0.3, 0.3, 0.1)),
	-0.3,
	"random(-0.3, 0.3, 0.1) with Math.random=0.05 should land on -0.3, not -0.4"
);

// Grid value -0.3 must appear in a large sample (was missing before the fix).
assert.ok(
	valuesSeenOverDraws([-0.3, 0.3, 0.1], 100000).has(-0.3),
	"random(-0.3, 0.3, 0.1) should include -0.3 in the value set"
);

// Deterministic draw aimed at 0.29 with increment 0.01.
const aimedAt029 = withRandom((0.29 + 0.01 / 2) / (1 + 0.01 * 0.99), () =>
	random(0, 1, 0.01)
);
assert.strictEqual(
	aimedAt029,
	0.29,
	"random(0, 1, 0.01) draw aimed at 0.29 should match snap(0.01, 0.29)"
);
assert.strictEqual(aimedAt029, snap(0.01, 0.29));

// Results must stay within [min, max] for the issue ranges.
for (const args of [
	[-0.3, 0.3, 0.1],
	[-1, 0, 0.1],
]) {
	const [min, max] = args;
	const seen = valuesSeenOverDraws(args, 100000);
	for (const v of seen) {
		assert.ok(
			v >= min - 1e-9 && v <= max + 1e-9,
			`value ${v} outside [${min}, ${max}] for random(${args.join(", ")})`
		);
	}
}

console.log("utils-random-issue-665: all assertions passed");