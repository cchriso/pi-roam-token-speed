// The speed math: output tokens over a measured duration, with unusable answers left out.
import assert from "node:assert/strict";
import { it } from "node:test";
import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";
import { speedsOf, summarize, tierOf } from "../speed.ts";

/** An assistant message carrying only the fields the speed math reads. */
function answer(over: Record<string, unknown>): unknown {
	return {
		role: "assistant",
		usage: { output: 100 },
		stopReason: "stop",
		durationMs: 1000,
		...over,
	};
}

function entry(model: readonly unknown[]): EntryRecord {
	return { id: 1, conversationId: "c1", kind: "answer", model } as unknown as EntryRecord;
}

it("measures tokens per second from output and duration", () => {
	const speeds = speedsOf([entry([answer({ usage: { output: 120 }, durationMs: 2000 })])]);
	assert.deepEqual(speeds, [{ output: 120, durationMs: 2000, tps: 60 }]);
});

it("leaves out answers without a duration, without output, or that errored or were aborted", () => {
	assert.deepEqual(
		speedsOf([
			entry([
				answer({ durationMs: undefined }),
				answer({ usage: { output: 0 } }),
				answer({ stopReason: "error" }),
				answer({ stopReason: "aborted" }),
				{ role: "user" },
				"not a message",
			]),
		]),
		[],
	);
});

it("summarizes the newest answer and the duration-weighted average", () => {
	const summary = summarize([
		{ output: 100, durationMs: 1000, tps: 100 },
		{ output: 50, durationMs: 1000, tps: 50 },
	]);
	assert.deepEqual(summary, { last: { output: 100, durationMs: 1000, tps: 100 }, averageTps: 75, answers: 2 });
	assert.equal(summarize([]), undefined);
});

it("tiers like the CLI extension", () => {
	assert.equal(tierOf(10), "slow");
	assert.equal(tierOf(20), "medium");
	assert.equal(tierOf(40), "fast");
	assert.equal(tierOf(45), "blazing");
});

it("uses the last assistant response in a newest-last Pi Roam page", () => {
	const page = [entry([answer({ durationMs: 2000 })]), entry([answer({})]), entry([{ role: "user" }])];
	const summary = summarize(speedsOf(page));
	assert.equal(summary?.last.tps, 100);
	assert.equal(summary?.averageTps, 200 / 3);
});
