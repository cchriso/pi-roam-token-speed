// Request averages from committed assistant messages, not streaming throughput.

import type { AssistantMessage, EntryRecord } from "@earendil-works/pi-roam/v1/web";

/** One answer's speed. */
export type AnswerSpeed = {
	/** Output tokens the provider reported. */
	readonly output: number;
	/** How long the response took, in milliseconds. */
	readonly durationMs: number;
	/** Output tokens per second. */
	readonly tps: number;
};

/** The speed of the newest answer, and the duration-weighted speed of every answer in the sample. */
export type SpeedSummary = {
	readonly last: AnswerSpeed;
	/** Total output tokens over total generation time, across the sampled answers. */
	readonly averageTps: number;
	/** How many answers the average rests on. */
	readonly answers: number;
};

/** The CLI extension's tiers, by tokens per second. */
export type SpeedTier = "slow" | "medium" | "fast" | "blazing";

export function tierOf(tps: number): SpeedTier {
	if (tps < 15) return "slow";
	if (tps < 30) return "medium";
	if (tps < 45) return "fast";
	return "blazing";
}

/** The CLI extension's tier colours. */
export const TIER_COLORS: Readonly<Record<SpeedTier, string>> = {
	slow: "#ff4444",
	medium: "#ffaa00",
	fast: "#00ff88",
	blazing: "#44ddff",
};

/**
 * The speed of every measurable answer in `entries`, newest first. Pi Roam delivers pages
 * oldest first even for descending queries. Answers without timing or output, or that ended
 * in an error or an abort carry no usable speed and are left out.
 */
export function speedsOf(entries: readonly EntryRecord[]): AnswerSpeed[] {
	const speeds: AnswerSpeed[] = [];
	for (const entry of entries.toReversed()) {
		for (const message of (entry.model ?? []).toReversed()) {
			const speed = speedOf(message);
			if (speed !== undefined) speeds.push(speed);
		}
	}
	return speeds;
}

/** The summary of a sample of speeds, newest first; `undefined` when none is measurable. */
export function summarize(speeds: readonly AnswerSpeed[]): SpeedSummary | undefined {
	const [last] = speeds;
	if (last === undefined) return undefined;
	let output = 0;
	let durationMs = 0;
	for (const speed of speeds) {
		output += speed.output;
		durationMs += speed.durationMs;
	}
	return { last, averageTps: (output * 1000) / durationMs, answers: speeds.length };
}

function speedOf(message: unknown): AnswerSpeed | undefined {
	if (typeof message !== "object" || message === null) return undefined;
	const { role, usage, durationMs, stopReason } = message as Partial<AssistantMessage>;
	if (role !== "assistant" || stopReason === "error" || stopReason === "aborted") return undefined;
	const output = usage?.output;
	if (typeof output !== "number" || output <= 0) return undefined;
	if (typeof durationMs !== "number" || durationMs <= 0) return undefined;
	return { output, durationMs, tps: (output * 1000) / durationMs };
}
