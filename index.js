/**
 * Host half of the OpenCode Go usage plugin.
 *
 * The usage route reads the configured OpenCode Go API key from the row config,
 * DSH credential store, or launch environment — never from OpenCode's own
 * auth.json. The separate details route reads Console subscription and invoice
 * information only when the browser opens the billing dialog. The key never
 * reaches the browser.
 */

export const name = 'opencode-go-usage'

/** Exact routes below the authenticated `/api` channel the browser half calls. */
const USAGE_PATH = '/api/opencode-go/usage'
const DETAILS_PATH = '/api/opencode-go/details'
/** Official usage endpoint documented at https://opencode.ai/docs/console/go/#usage */
const USAGE_URL = 'https://opencode.ai/inference/go/v1/usage'
const CONSOLE_ORIGIN = 'https://opencode.ai'
const USER_AGENT = 'dsh-opencode-go-usage/1.1'
/** Meters the endpoint reports, in display order. */
const METER_KEYS = ['rolling', 'weekly', 'monthly']
/** Console's monetary unit: 1 currency unit = 1e8 microcents. */
const MICROCENTS_PER_UNIT = 100_000_000
const MAX_INVOICES = 20

/** Credential-reference grammar the credential store accepts. */
const CREDENTIAL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/u

const EMPTY_CONFIG = {}

/**
 * Register the usage and billing-details channels while the Host owns Connection.
 * A details failure is returned inside that route only; usage remains independent.
 * @param ctx - plugin context.
 * @param config - row config; every field is optional.
 */
export function apply(ctx, config) {
  const options = readOptions(config)
  const reader = createReader(options, () => {
    const store = ctx.get('credentials')
    return store !== undefined && store !== null ? store : undefined
  })
  const details = createDetailsReader(options, reader)

  ctx.inject(['connection'], (scope) => {
    scope.effect(() => scope.connection.fetch.register({
      path: USAGE_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => respond(request, async (refresh) => reader.read(refresh, request.signal)),
    }), 'opencode-go-usage: usage route')
    scope.effect(() => scope.connection.fetch.register({
      path: DETAILS_PATH,
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => respond(request, async (refresh) => details.read(refresh)),
    }), 'opencode-go-usage: details route')
  })
}

async function respond(request, read) {
  const headers = { 'cache-control': 'no-store' }
  try {
    const refresh = new URL(request.url).searchParams.get('refresh') === '1'
    return Response.json({ ok: true, value: await read(refresh) }, { headers })
  } catch (error) {
    return Response.json(
      replyFailure(codeOf(error), messageOf(error), detailsOf(error)),
      { headers },
    )
  }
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
    invoiceLimit: raw.invoiceLimit === undefined
      ? MAX_INVOICES
      : boundedInt(raw.invoiceLimit, 5, 50, MAX_INVOICES),
    timeoutMs: positiveNumber(raw.timeoutMs, 15000),
    cacheMs: positiveNumber(raw.cacheMs, 20000),
  }
}

/**
 * Lazy Console reader. Only the documented OpenCode origin is queried, and only
 * when usageUrl still points at OpenCode: a key configured for a custom gateway
 * must never be forwarded to OpenCode's Console API.
 */
function createDetailsReader(options, usage) {
  let cached = null
  let inflight = null

  async function load() {
    if (options.usageUrl !== USAGE_URL) return detailsFailure('unsupported')
    const credential = await usage.credential()
    const query = `?limit=${encodeURIComponent(options.invoiceLimit)}`
    const [planResult, billResult] = await Promise.all([
      readConsole('/go/status', credential.key, options.timeoutMs),
      readConsole(`/billing/invoices${query}`, credential.key, options.timeoutMs),
    ])
    const plan = planResult.ok && isObject(planResult.body) ? subscriptionDetails(planResult.body) : null
    const renewal = plan?.recognized ? plan : null
    const invoices = billResult.ok ? invoiceDetails(billResult.body, options.invoiceLimit) : null
    const value = {
      fetchedAt: new Date().toISOString(),
      renewal,
      renewalError: planResult.ok ? (renewal === null ? 'bad-response' : null) : planResult.reason,
      invoices,
      invoicesError: billResult.ok ? (invoices === null ? 'bad-response' : null) : billResult.reason,
      invoiceLimit: options.invoiceLimit,
    }
    // One denied credential usually means the key lacks Console read permissions.
    return value.renewalError === 'unauthorized' && value.invoicesError === 'unauthorized'
      ? detailsFailure('denied') : value
  }

  function read(force = false) {
    if (force) cached = null
    if (cached !== null && Date.now() - cached.at < options.cacheMs) return Promise.resolve(cached.value)
    if (inflight !== null) return force ? inflight.then(() => read(true)) : inflight
    inflight = load().then((value) => {
      // Retry permissions and transient failures immediately; only cache complete reads.
      if (value.renewalError === null && value.invoicesError === null) cached = { at: Date.now(), value }
      return value
    }).finally(() => { inflight = null })
    return inflight
  }

  return { read }
}

function detailsFailure(reason) {
  return {
    fetchedAt: new Date().toISOString(),
    renewal: null,
    renewalError: reason,
    invoices: null,
    invoicesError: reason,
    invoiceLimit: 0,
  }
}

/** Read a Console endpoint with the existing Host credential and a bounded timeout. */
async function readConsole(route, credential, timeoutMs) {
  try {
    const response = await requestWithTimeout(`${CONSOLE_ORIGIN}/console/api${route}`, {
      method: 'GET',
      headers: { authorization: `Bearer ${credential}`, accept: 'application/json', 'user-agent': USER_AGENT },
    }, timeoutMs)
    const { ok, status, bodyText } = response
    let body
    try { body = JSON.parse(bodyText) } catch { return { ok: false, reason: 'bad-response' } }
    if (ok) return { ok: true, body }
    if (status === 401) return { ok: false, reason: 'unauthorized' }
    if (status === 403) return { ok: false, reason: 'forbidden' }
    if (status === 404) return { ok: false, reason: 'unsupported' }
    if (status === 429) return { ok: false, reason: 'rate-limited' }
    // Console has no stable public error-code contract. Do not relay arbitrary
    // upstream error text, which may contain request details or echo the key.
    return { ok: false, reason: 'failed' }
  } catch (error) {
    return { ok: false, reason: error?.code === 'timeout' ? 'timeout' : 'network' }
  }
}

/** Convert Console microcents to major currency units ($1.00 = 100,000,000 microcents). */
function microCentsToAmount(value) {
  if (typeof value === 'string' && /^\d{1,15}$/u.test(value)) value = Number(value)
  if (!Number.isSafeInteger(value) || value < 0) return null
  return value / MICROCENTS_PER_UNIT
}

function subscriptionDetails(body) {
  const access = isObject(body.access) ? body.access : {}
  const failure = isObject(body.renewalFailure)
  const accessEnds = isoOrNull(access.endsAt)
  const termEnds = isoOrNull(body.termEndsAt)
  const pausedAt = isoOrNull(body.pausedUntil)
  const stopReason = textOf(body.renewalStopReason)
  const limitStopped = body.renewalLimitStopped === true
  const stopped = body.cancelAtPeriodEnd === true || stopReason !== '' || pausedAt !== null || limitStopped
  const recognized = textOf(body.product) !== '' || accessEnds !== null || termEnds !== null || pausedAt !== null
    || typeof body.cancelAtPeriodEnd === 'boolean' || typeof body.renewalPending === 'boolean'
    || isoOrNull(body.renewalRetryAt) !== null || isObject(body.renewalCheckout)
  const pending = typeof body.renewalPending === 'boolean' ? body.renewalPending : null
  const accessEndsAt = accessEnds ?? termEnds ?? pausedAt
  const termAt = stopped || failure ? null : termEnds ?? accessEndsAt
  const autoRenew = stopped ? false : typeof body.cancelAtPeriodEnd === 'boolean' ? true : null
  const discountAmount = isObject(body.renewalDiscount) ? microCentsToAmount(body.renewalDiscount.amountMicroCents) : null
  const discount = discountAmount === null ? null : { amount: discountAmount, currency: textOf(body.renewalCurrency) || null }
  return {
    recognized,
    accessEndsAt,
    termAt,
    autoRenew,
    blocked: body.renewalLimitStopped === true || failure,
    renewalPending: pending,
    retryAt: isoOrNull(body.renewalRetryAt),
    // Only the Console's own renewal quote is evidence of the next charge.
    nextAmount: stopped || failure ? null : amountOf(body.renewalCheckout, body.renewalCurrency),
    // A renewal discount is shown only when Console sends it; it is not an estimate.
    discount,
    method: textOf(body.paymentMethodKind) || null,
    renewalStopped: stopped,
  }
}

function amountOf(quote, fallbackCurrency) {
  if (!isObject(quote)) return null
  const cents = typeof quote.amountCents === 'string' && /^\d{1,12}$/u.test(quote.amountCents)
    ? Number(quote.amountCents) : quote.amountCents
  if (!Number.isFinite(cents) || cents < 0) return null
  const currency = textOf(quote.currency) || textOf(fallbackCurrency)
  if (currency === '') return null
  return { amount: cents / 100, currency }
}

/** Console returns a list of invoice records; reject unknown envelopes rather than show an empty history. */
function invoiceDetails(body, limit) {
  const rows = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : Array.isArray(body?.items) ? body.items : null
  if (rows === null) return null
  const entries = rows.map(invoiceRow).filter(row => row !== null)
    .sort((a, b) => (Date.parse(b.paidAt) || 0) - (Date.parse(a.paidAt) || 0))
  return {
    entries: entries.slice(0, limit),
    truncated: entries.length > limit,
    invoiceNumberOnlyCount: rows.length - entries.length,
  }
}

function invoiceRow(row) {
  if (!isObject(row)) return null
  const amount = microCentsToAmount(row.amountPaidMicroCents)
    ?? (Number.isFinite(row.amountCents) && row.amountCents >= 0 ? row.amountCents / 100 : null)
  if (amount === null) return null
  return {
    id: textOf(row.id) || null,
    invoiceNumber: textOf(row.number) || textOf(row.invoiceNumber) || null,
    purpose: textOf(row.purpose) || null,
    amount,
    currency: textOf(row.currency) || null,
    status: textOf(row.status) || null,
    paidAt: isoOrNull(row.paidAt),
    invoiceUrl: cloudDocumentUrl(row.hostedInvoiceUrl, true),
    pdfUrl: cloudDocumentUrl(row.invoicePdfUrl, false),
  }
}

/** Only emit links to Invoice/Receipt documents controlled by OpenCode or Stripe. */
function cloudDocumentUrl(value, invoice) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username !== '' || url.password !== '') return null
    if (url.hostname === 'opencode.ai' && !url.port && /^\/console\/(?:invoices?|receipts?|billing(?:\/invoices?)?)(?:\/|$)/u.test(url.pathname)) return url.href
    if (url.hostname === 'stripe.com' || url.hostname.endsWith('.stripe.com')) {
      const allowed = invoice
        ? /^\/(?:invoice|i|receipt)\/|^\/invoice\/[^/]+\/pdf$/u
        : /^\/(?:invoice|i|receipt)\/.*pdf$/u
      return allowed.test(url.pathname) ? url.href : null
    }
    return null
  } catch { return null }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function boundedInt(value, min, max, fallback) {
  const number = Number(value)
  return Number.isInteger(number) && number >= min && number <= max ? number : fallback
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

  return { read, credential: () => resolveCredential(credentialsOf(), options) }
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
  const url = options.usageUrl
  const response = await requestWithTimeout(url, {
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

  if (!ok) throw httpFailure(status, body, url, credential.key)

  const meters = parseMeters(body)
  if (meters === undefined) {
    throw usageError('bad-response', 'The usage response did not contain usage meters.', {
      endpoint: url,
    })
  }

  return {
    fetchedAt: new Date().toISOString(),
    meters,
    credential: { source: credential.source, path: credential.path },
    endpoint: url,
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
    throw usageError('network', 'Could not reach the OpenCode usage endpoint.', {})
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
 * @param endpoint - request URL.
 * @param secret - configured key, redacted from any upstream text before returning it.
 * @returns error to throw.
 */
function httpFailure(status, body, endpoint, secret) {
  const error = body !== null && typeof body === 'object' && body.error !== null && typeof body.error === 'object'
    ? body.error
    : undefined
  const rawMessage = error !== undefined && typeof error.message === 'string' && error.message !== ''
    ? error.message
    : `The usage request returned HTTP ${status}.`
  const message = redactText(rawMessage, secret)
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
  return usageError('http', message, { status, endpoint })
}

/** Remove every complete occurrence of the configured key from an upstream message. */
function redactText(text, secret) {
  if (typeof text !== 'string') return ''
  return secret === '' ? text : text.split(secret).join('[redacted]')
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

function textOf(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function positiveNumber(value, fallback) {
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : fallback
}
