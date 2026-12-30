# OpenCode Go usage

A DeepSeek Harness plugin that shows how much of an [OpenCode Go](https://opencode.ai/docs/console/go/) subscription is used. It reads the same numbers the OpenCode console shows: the rolling 5-hour window, the weekly window, and the monthly allowance.

## Where it appears

- **Below the message composer** — a compact strip with the three meters and one percentage each. Hover it for reset times; the ↻ button forces a refresh.
- **Settings › OpenCode Go** — the full page: one meter row per window, limit state, reset time, last update, key source, and a refresh button.

Both surfaces share one snapshot source. While either is mounted the page re-reads the route every 60 seconds (paused while the page is hidden; five minutes while the last answer was a rejected key or an inactive subscription), and the Host caches a successful answer for 20 seconds so both surfaces never double-fetch. The strip stays hidden until there is something to show, and always stays hidden when no Go key exists — the Settings page explains how to add one.

## Where the API key comes from

The Host half uses an explicit key only, in this order:

1. `config.apiKey` on this plugin's row.
2. The reference named by `config.keyEnv` (default `OPENCODE_GO_API_KEY`) in the DSH credential store — the same key the model provider uses.
3. That same environment variable in the Harness launch environment.

It deliberately does **not** read `~/.local/share/opencode/auth.json`, `account.json`, or any other client's credential file: the key belongs to the user's DSH configuration, and nothing else is borrowed. The key never reaches the browser.

The key never reaches the browser. The Host registers one exact route on the authenticated `/api` channel (`GET /api/opencode-go/usage`); the browser half reads it from the page, and the Host performs the HTTPS request to `opencode.ai/inference/go/v1/usage` with one 15-second deadline covering headers and body.

## Configuration

Every field is optional. Set them on the plugin row in the profile's `cordis.patch.yml` (or through the Settings › Plugins editor):

```yaml
- id: opencode-go-usage
  name: '@local/opencode-go-usage'
  config:
    apiKey: oc_sk_...       # explicit key; overrides the credential store
    keyEnv: OPENCODE_GO_API_KEY   # credential reference to read when apiKey is empty
    usageUrl: https://opencode.ai/inference/go/v1/usage
    timeoutMs: 15000
    cacheMs: 20000
```

The row has no generated settings form; edit it in the profile's `cordis.patch.yml` and reload the bundle. Point `usageUrl` at a different endpoint if your workspace reports usage elsewhere.

## Failure states

- **No key** — nothing is configured under `apiKey` or the `keyEnv` reference; the card says how to configure one.
- **401** — the key is unknown or revoked; sign in again or paste a new key.
- **403 `EntitlementError`** — the workspace has no active Go subscription. The card links to the console checkout URL the API returns.
- **Network / timeout** — the last known percentages stay on screen with an error notice, so a temporary outage does not blank the view.

## Limitations

- Only the documented Go usage endpoint is read; there is no Zen/Console balance, per-model breakdown, or history.
- The plugin needs the Host `connection` service to publish the route; in a profile without it the row loads but serves nothing, and the UI reports a transport failure.
- Usage numbers are what the endpoint reports — they refresh on the endpoint's own cadence, not instantly after a request.

## Install

Plugins › **Add plugin** → choose this directory (it is a local bundle). Enabling it needs a Host restart or the HMR activation the Plugins page reports.

## Files

- `index.js` — Host half: credential resolution, usage request, cache, and the `/api/opencode-go/usage` route.
- `client.js` — browser half: the composer strip and the Settings page.
- `cordis.patch.yml` — the bundle patch inserting the `opencode-go-usage` row.
- `locale/` — plugin metadata in English and Chinese.
- `docs/` — the plugin detail image.
