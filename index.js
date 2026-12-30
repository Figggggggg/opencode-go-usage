/**
 * Host half of the OpenCode Go usage plugin.
 *
 * It reads the configured OpenCode Go API key from the row config, the DSH
 * credential store, or the launch environment — never from OpenCode's own
 * auth.json — then calls the official usage endpoint (rolling 5-hour, weekly,
 * and monthly meters) with that key, caches the snapshot briefly, and serves it
 * to the plugin's browser half over an authenticated exact route on the shared
 * `/api` channel.
 */

export const name = 'opencode-go-usage'

/** Exact route below the authenticated `/api` channel the browser half calls. */
const USAGE_PATH = '/api/opencode-go/usage'
/** Official usage endpoint documented at https://opencode.ai/docs/console/go/#usage */
const USAGE_URL = 'https://opencode.ai/inference/go/v1/usage'
const USER_AGENT = 'dsh-opencode-go-usage/1.0'
/** Meters the endpoint reports, in display order. */
const METER_KEYS = ['rolling', 'weekly', 'monthly']

/** Credential-reference grammar the credential store accepts. */
const CREDENTIAL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/u

const EMPTY_CONFIG = {}

/**
 * Register the usage channel while the Host owns a Connection carrier.
 * @param ctx - plugin context.
 * @param config - row config; every field is optional.
 */
export function apply(ctx, config) {
  const options = readOptions(config)
  const reader = createReader(options, () => {
    const store = ctx.get('credentials')
    return store !== undefined && store !== null ? store : undefined
  })

  ctx.inject(['connection'], (scope) => {
    scope.effect(() => scope.connection.fetch.register({
      path: USAGE_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const headers = { 'cache-control': 'no-store' }
        try {
          const refresh = new URL(request.url).searchParams.get('refresh') === '1'
          return Response.json({ ok: true, value: await reader.read(refresh, request.signal) }, { headers })
        } catch (error) {
          return Response.json(
            replyFailure(codeOf(error), messageOf(error), detailsOf(error)),
            { headers },
          )
        }
      },
    }), 'opencode-go-usage: usage route')
  })
}

/**
 * Read the row config defensively: an unvalidated row may hold any JSON value.
 * @param config - raw row config.
 * @returns normalized options.
 */
function readOptions(config) {
  const raw = config !== null && typeof config === 'object' ? config : EMPTY_CONFIG
  return {
    apiKey: textOf(raw.apiKey),
    keyEnv: textOf(raw.keyEnv) || 'OPENCODE_GO_API_KEY',
    usageUrl: textOf(raw.usageUrl) || USAGE_URL,
    timeoutMs: positiveNumber(raw.timeoutMs, 15000),
    cacheMs: positiveNumber(raw.cacheMs, 20000),
  }
}

/**
 * Snapshot reader with a short success cache and one in-flight request.
 * @param options - resolved options.
 * @param credentialsOf - reads the live credential store, when this profile has one.
 * @returns reader with `read(force, signal)`.
 */
function createReader(options, credentialsOf) {
  let cached = null
  let inflight = null

  const read = (force, signal) => {
    if (!force && cached !== null && Date.now() - cached.at < options.cacheMs) {
      return Promise.resolve(cached.value)
    }
    if (inflight !== null) return inflight
    inflight = (async () => {
      const credential = await resolveCredential(credentialsOf(), options)
      const value = await fetchUsage(options, credential, signal)
      cached = { at: Date.now(), value }
      return value
    })().finally(() => { inflight = null })
    return inflight
  }

  return { read }
}

/**
 * Find the Go key: an explicit row key wins, then the DSH credential store
 * (the same reference the model provider uses), then the launch environment.
 * OpenCode's own auth.json is deliberately not consulted: the plugin reads the
 * key the user configured for DSH and never another client's credential file.
 * @param store - credential store, or undefined when this profile has none.
 * @param options - resolved options.
 * @returns key and its origin.
 */
async function resolveCredential(store, options) {
  if (options.apiKey !== '') return { key: options.apiKey, source: 'config' }

  const name = options.keyEnv
  if (CREDENTIAL_NAME.test(name) && store !== undefined && typeof store.resolve === 'function') {
    try {
      const hit = await store.resolve(name)
      const value = hit !== null && typeof hit === 'object' ? textOf(hit.value) : ''
      if (value !== '') {
        // A stored value outranks the environment; the local provider reports which layer answered.
        return { key: value, source: hit.source === 'env' ? 'env' : 'stored' }
      }
    } catch {
      // A store that refuses this reference must not block the environment fallback.
    }
  }

  const fromEnv = textOf(process.env[name])
  if (fromEnv !== '') return { key: fromEnv, source: 'env' }

  throw usageError('no-key', `No "${name}" key is configured for OpenCode Go.`, { keyEnv: name })
}

/**
 * Ask the usage endpoint and normalize its meters.
 * @param options - resolved options.
 * @param credential - resolved key.
 * @returns snapshot for the browser half.
 */
async function fetchUsage(options, credential, signal) {
  const response = await requestWithTimeout(options.usageUrl, {
    method: 'GET',
    headers: {
      authorization: `Bearer ${credential.key}`,
      accept: 'application/json',
      'user-agent': USER_AGENT,
    },
  }, options.timeoutMs, signal)

  const { status, ok, bodyText } = response
  let body
  try {
    body = bodyText === '' ? undefined : JSON.parse(bodyText)
  } catch {
    body = undefined
  }

  if (!ok) throw httpFailure(status, body, bodyText, options.usageUrl)

  const meters = parseMeters(body)
  if (meters === undefined) {
    throw usageError('bad-response', 'The usage response did not contain usage meters.', {
      endpoint: options.usageUrl,
      body: clip(bodyText, 600),
    })
  }

  return {
    fetchedAt: new Date().toISOString(),
    meters,
    credential: { source: credential.source, path: credential.path },
    endpoint: options.usageUrl,
  }
}

/**
 * Perform one GET and read its body inside a single deadline that also honors
 * the caller's abort, so a stalled body can never outlive the request.
 * @param url - absolute URL.
 * @param init - fetch init.
 * @param timeoutMs - deadline for headers and body together.
 * @param signal - caller cancellation, such as the page closing the request.
 * @returns status, ok, and the decoded body text.
 */
async function requestWithTimeout(url, init, timeoutMs, signal) {
  if (typeof fetch !== 'function') {
    throw usageError('unsupported-runtime', 'This Harness runtime does not provide fetch().', {})
  }
  const controller = new AbortController()
  const timer = setTimeout(() => { controller.abort() }, timeoutMs)
  const combined = typeof AbortSignal.any === 'function' && signal !== undefined
    ? AbortSignal.any([controller.signal, signal])
    : controller.signal
  try {
    const response = await fetch(url, { ...init, signal: combined })
    const bodyText = await response.text()
    return { status: response.status, ok: response.ok, bodyText }
  } catch (error) {
    if (signal !== undefined && signal.aborted) {
      throw usageError('aborted', 'The page closed the usage request.', {})
    }
    if (controller.signal.aborted) {
      throw usageError('timeout', `The usage request timed out after ${timeoutMs} ms.`, { timeoutMs })
    }
    throw usageError('network', 'Could not reach the OpenCode usage endpoint.', {
      reason: error instanceof Error ? error.message : String(error),
    })
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Translate the endpoint's usage payload into the three normalized meters.
 * @param body - parsed JSON response.
 * @returns meters, or undefined when the payload is not a usage response.
 */
function parseMeters(body) {
  if (body === null || typeof body !== 'object') return undefined
  const usage = body.usage
  if (usage === null || typeof usage !== 'object') return undefined
  const meters = {}
  let found = false
  for (const key of METER_KEYS) {
    const raw = usage[key]
    if (raw === null || typeof raw !== 'object') continue
    const percent = Number(raw.percent)
    if (!Number.isFinite(percent)) continue
    found = true
    meters[key] = {
      status: raw.status === 'rate-limited' ? 'rate-limited' : 'ok',
      percent: Math.min(100, Math.max(0, Math.floor(percent))),
      resetsAt: isoOrNull(raw.resetsAt),
    }
  }
  return found ? meters : undefined
}

/**
 * Translate a non-2xx response into a coded failure with an actionable detail.
 * @param status - HTTP status.
 * @param body - parsed JSON error body, when any.
 * @param bodyText - raw body for diagnostics.
 * @param endpoint - request URL.
 * @returns error to throw.
 */
function httpFailure(status, body, bodyText, endpoint) {
  const error = body !== null && typeof body === 'object' && body.error !== null && typeof body.error === 'object'
    ? body.error
    : undefined
  const message = error !== undefined && typeof error.message === 'string' && error.message !== ''
    ? error.message
    : `The usage request returned HTTP ${status}.`
  const consoleUrl = firstUrl(message)

  if (status === 401) {
    return usageError('unauthorized', message, { status, endpoint })
  }
  if (status === 403) {
    // A 403 is not always the subscription: a region block, WAF, or revoked
    // session also arrives with 403, and telling the user to subscribe would be wrong.
    const entitlement = (error !== undefined && error.type === 'EntitlementError')
      || /subscription|entitlement/iu.test(message)
    if (entitlement) {
      return usageError('entitlement', message, {
        status,
        endpoint,
        ...(consoleUrl === null ? {} : { consoleUrl }),
      })
    }
  }
  return usageError('http', message, { status, endpoint, body: clip(bodyText, 600) })
}

/**
 * Build one error carrying a stable code and JSON details.
 * @param code - stable failure code.
 * @param message - human-readable message.
 * @param details - JSON details.
 * @returns error.
 */
function usageError(code, message, details) {
  const error = new Error(message)
  error.code = code
  error.details = details
  return error
}

/**
 * Shape the Connection RPC failure envelope.
 * @param code - stable failure code.
 * @param message - human-readable message.
 * @param details - JSON details.
 * @returns RPC result.
 */
function replyFailure(code, message, details) {
  return {
    ok: false,
    error: {
      code: typeof code === 'string' && code !== '' ? code : 'unknown',
      message: typeof message === 'string' && message !== '' ? message : 'The usage request failed.',
      details: details !== null && typeof details === 'object' ? details : {},
    },
  }
}

function codeOf(error) {
  return error instanceof Error && typeof error.code === 'string' ? error.code : 'unknown'
}

function messageOf(error) {
  return error instanceof Error && error.message !== '' ? error.message : 'The usage request failed.'
}

function detailsOf(error) {
  return error instanceof Error && error.details !== null && typeof error.details === 'object' ? error.details : {}
}

function isoOrNull(value) {
  if (typeof value !== 'string' || value === '') return null
  return Number.isNaN(new Date(value).getTime()) ? null : value
}

function firstUrl(text) {
  const match = /https:\/\/[^\s"'<>)]+/u.exec(text)
  return match === null ? null : match[0].replace(/[.,;:]+$/u, '')
}

function clip(text, limit) {
  return typeof text === 'string' && text.length > limit ? `${text.slice(0, limit)}…` : text
}

function textOf(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function positiveNumber(value, fallback) {
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : fallback
}

