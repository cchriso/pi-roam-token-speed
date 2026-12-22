# Token Speed for Pi Roam

[![npm version](https://img.shields.io/npm/v/pi-roam-token-speed)](https://www.npmjs.com/package/pi-roam-token-speed) [![GitHub release](https://img.shields.io/github/v/release/cchriso/pi-roam-token-speed)](https://github.com/cchriso/pi-roam-token-speed/releases)

[![Weekly downloads](https://img.shields.io/npm/dw/pi-roam-token-speed)](https://www.npmjs.com/package/pi-roam-token-speed) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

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
git:github.com/cchriso/pi-roam-token-speed@v0.1.1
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

1. On a branch, update `version` in both `package.json` and `plugin.json`, the changelog and the GitHub install example. Open a PR and merge it into `main` after `verify` passes.
2. Publish a **stable GitHub release** tagged `vX.Y.Z` at the merged commit. A tag push alone does not stage a release. Version tags cannot be moved or deleted under the repository rules.
3. The `publish.yml` workflow checks versions, calculation tests and the npm file list. Its release job checks that the commit is on `main` and stages the package with OIDC and provenance. The npm trusted publisher must grant **stage publish only**, never direct publish. No npm token secret is needed.
4. Review the staged version independently on npm. Check the source, version and package contents against the reviewed commit before approving with your npm account. The CLI equivalents are `npm stage list pi-roam-token-speed`, `npm stage view <stage-id>`, `npm stage download <stage-id>` and, only after review, `npm stage approve <stage-id>`. Reject unexpected uploads.

## Acknowledgements

Inspired by [pi-token-speed](https://github.com/gsanhueza/pi-token-speed) by Gabriel Sanhueza for the Pi Coding Agent. This independent Pi Roam plugin is not affiliated with or endorsed by Earendil Inc.

See [third-party notices](THIRD_PARTY_NOTICES.md) for the Pi Roam plugin scaffold license.

## License

[MIT](LICENSE). Free for personal and commercial use. Keep the copyright and license notice when distributing copies or substantial portions of the software.
