import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { AgentConversation } from "@earendil-works/pi-roam/v1/sessions";
import { type EntryRecord, useAction, useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type ComposerButtonProps, composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { messages } from "./messages.ts";
import { tokenSpeedPlugin } from "./plugin.ts";
import { type SpeedSummary, speedsOf, summarize, TIER_COLORS, tierOf } from "./speed.ts";

/** How many of the newest entries one poll reads: enough for a handful of answers. */
const SAMPLE = 20;
/** How often the part re-reads, in milliseconds. */
const POLL_MS = 2000;

/** No state member to follow: the part reads entries by method, through the Read tick. */
const NO_READ = [] as const;

export default defineFacet((_host, self) => {
	composerPart(self, { slot: "footer", part: tokenSpeedPlugin.id("speed"), component: TokenSpeed });
	self.contribute(Translations, messages.translations);
});

/** The footer entry: the last answer's speed, and the average of the sampled answers. */
function TokenSpeed({ where }: ComposerButtonProps) {
	const { session, conversation } = where;
	const hold = useHeld(
		AgentConversation,
		session === undefined || conversation === undefined ? undefined : { session, conversation },
		NO_READ,
	);
	const reader = hold.kind === "ready" ? hold.held.can.read : undefined;
	const { overlap } = useAction(reader);
	const read = useEffectEvent(overlap);
	const { t } = useMessages(messages);
	const [sample, setSample] = useState<{ reader: typeof reader; summary: SpeedSummary }>();
	const summary = reader && sample?.reader === reader ? sample.summary : undefined;
	const request = useMemo(() => ({ reader }), [reader]);

	useEffect(() => {
		if (request.reader === undefined) return;
		let current = true;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const poll = async () => {
			const settled = await read(async (ctx) => {
				const page = await request.reader!.entries({ order: "descending", limit: SAMPLE }, ctx);
				// SAFETY: AgentConversation.entries returns Durable entries; only model messages are read.
				return summarize(speedsOf(page.items as EntryRecord[]));
			});
			if (!current) return;
			setSample(
				settled.kind === "done" && settled.value ? { reader: request.reader, summary: settled.value } : undefined,
			);
			timer = setTimeout(() => void poll(), POLL_MS);
		};
		void poll();
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [request]);

	if (session === undefined || conversation === undefined || summary === undefined) return null;
	const tier = tierOf(summary.last.tps);
	// Compact on purpose: the footer wraps on items' max-content width, so the part needs a small
	// flex-basis (not just small text) for the model pickers and figures to share its line. The
	// tooltip carries the full meaning.
	return (
		<span
			data-token-speed=""
			data-tier={tier}
			style={{
				color: TIER_COLORS[tier],
				flex: "0 1 160px",
				fontSize: "13px",
				letterSpacing: "-0.01em",
				// Room for descenders (the g in avg): 1 clipped them against the footer's baseline.
				lineHeight: 1.3,
				margin: 0,
				overflow: "hidden",
				padding: 0,
				textOverflow: "ellipsis",
				whiteSpace: "nowrap",
			}}
			title={t("speedTitle")}
		>
			⚡{summary.last.tps.toFixed(1)} tok/s · {summary.averageTps.toFixed(1)} {t("average")} ·{summary.answers}
		</span>
	);
}
