// The plugin's texts people read: the footer's label and tooltip.

import { tokenSpeedPlugin } from "./plugin.ts";

export const messages = tokenSpeedPlugin.messages({
	en: {
		average: "avg",
		speedTitle:
			"Tokens per second: last answer, then the duration-weighted average of the sampled answers (count at the end)",
	},
	de: {
		average: "Ø",
		speedTitle:
			"Tokens pro Sekunde: letzte Antwort, dann der zeitgewichtete Durchschnitt der erfassten Antworten (Anzahl am Ende)",
	},
});
