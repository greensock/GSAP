import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Load the ESM source directly (src/ has no imports) so the test runs without a build step.
const source = readFileSync(new URL("../src/gsap-core.js", import.meta.url), "utf8");
const { gsap } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

test("Timeline.remove() removes an array of tweens, timelines and labels", () => {
	const tl = gsap.timeline({ paused: true });
	const target = { x: 0, y: 0 };
	const tween = gsap.to(target, { x: 1, duration: 1 });
	const sub = gsap.timeline().to(target, { y: 1, duration: 1 });
	tl.add(tween, 0).add(sub, 1).addLabel("myLabel", 0.5);
	assert.equal(tl.remove([tween, sub, "myLabel"]), tl);
	assert.equal(tl.getChildren(false).length, 0);
	assert.deepEqual(tl.labels, {});
});

test("Timeline.remove() with an array also applies function entries", () => {
	const tl = gsap.timeline({ paused: true });
	const callback = () => {};
	const tween = gsap.to(callback, { x: 1, duration: 1 });
	tl.add(tween, 0);
	assert.equal(tl.remove([callback]), tl);
	assert.equal(tl.getChildren(false).length, 0);
});
