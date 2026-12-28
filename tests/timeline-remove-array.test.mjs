import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Load the ESM source directly (src/ and esm/gsap-core.js have no imports) so the test runs without a build step.
async function loadEsm(file) {
	const source = readFileSync(new URL(file, import.meta.url), "utf8");
	return (await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"))).gsap;
}

const gsap = await loadEsm("../src/gsap-core.js");
const esmCoreGsap = await loadEsm("../esm/gsap-core.js");
const packageGsap = require("gsap").gsap;
const minifiedGsap = require("../dist/gsap.min.js").gsap;
const allGsap = require("../dist/all.js").gsap;

function assertRemovesArray(instance) {
	const tl = instance.timeline({ paused: true });
	const target = { x: 0, y: 0 };
	const tween = instance.to(target, { x: 1, duration: 1 });
	const sub = instance.timeline().to(target, { y: 1, duration: 1 });
	tl.add(tween, 0).add(sub, 1).addLabel("myLabel", 0.5);
	assert.equal(tl.remove([tween, sub, "myLabel"]), tl);
	assert.equal(tl.getChildren(false).length, 0);
	assert.deepEqual(tl.labels, {});
}

test("Timeline.remove() removes an array of tweens, timelines and labels from src", () => {
	assertRemovesArray(gsap);
});

test("Timeline.remove() with an array also applies function entries", () => {
	const tl = gsap.timeline({ paused: true });
	const callback = () => {};
	const tween = gsap.to(callback, { x: 1, duration: 1 });
	tl.add(tween, 0);
	assert.equal(tl.remove([callback]), tl);
	assert.equal(tl.getChildren(false).length, 0);
});

test("Timeline.remove() accepts an array through the ESM core build", () => {
	assertRemovesArray(esmCoreGsap);
});

test("Timeline.remove() accepts an array through the package require entry (dist/gsap.js)", () => {
	assertRemovesArray(packageGsap);
});

test("Timeline.remove() accepts an array through the minified build (dist/gsap.min.js)", () => {
	assertRemovesArray(minifiedGsap);
});

test("Timeline.remove() accepts an array through the all bundle (dist/all.js)", () => {
	assertRemovesArray(allGsap);
});
