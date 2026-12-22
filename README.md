# Token Speed for Pi Roam

[![npm version](https://img.shields.io/npm/v/pi-roam-token-speed)](https://www.npmjs.com/package/pi-roam-token-speed) [![GitHub release](https://img.shields.io/github/v/release/cchriso/pi-roam-token-speed)](https://github.com/cchriso/pi-roam-token-speed/releases)

See the speed of the latest completed model request next to the model picker.

**⚡ 42.3 tok/s · 38.1 avg · 7**

Here the last request ran at 42.3 output tokens per second. The weighted average across 7 measured requests was 38.1 tok/s.

## Install

In Pi Roam, open **Plugins → Add plugin** and paste this source:

```text
npm:pi-roam-token-speed
```

Or use the Pi Roam CLI:

```sh
pi-roam plugin install npm:pi-roam-token-speed
```

If npm is unavailable in Pi Roam, use the GitHub release instead:

```text
git:github.com/cchriso/pi-roam-token-speed@v0.1.0
```

Choose one source only. If Git installation is unavailable, download the source ZIP from [Releases](https://github.com/cchriso/pi-roam-token-speed/releases), extract it to a permanent folder on the Pi host, and add the absolute folder path instead. Keep the folder in place. No separate build or API key is needed.

Open a session and send a message. The indicator appears below the composer once a response reports both output tokens and duration. To hide it, turn off **Token Speed** in Plugins. This is a Pi Roam plugin targeting the 1.10 public API, not a Pi coding-agent terminal extension.

## Measurements and privacy

- The footer checks the newest 20 transcript entries about every two seconds. It updates **after completion**, not per streamed token. A turn with tool calls can contain several model requests.
- Speed includes time waiting for the first token. The average divides total output tokens by total request time. Failed, aborted and unmeasurable responses are skipped.
- Red means below 15 tok/s, orange 15 to under 30, green 30 to under 45, and cyan 45 or above.
- The page receives recent entries, which can include message content, through Pi Roam's existing read permission. The calculation uses response metadata. The plugin has no external telemetry, persistent storage, server component or runtime dependencies beyond the host.

## Development

Use Node.js 26.15.1 or later. Run `npm test` for the calculation tests. For type and plugin checks, run `npm install --ignore-scripts` followed by `npm run check`.

## Releasing

Update `version` in both `package.json` and `plugin.json`, update the changelog and GitHub install example, and merge to `main`. Publish a **stable GitHub release** tagged `vX.Y.Z` at that commit. Pushing a tag alone does not publish. The `publish.yml` workflow checks the versions, calculation tests and package file list before publishing with npm trusted publishing (OIDC) and provenance. No npm token secret is needed.
