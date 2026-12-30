window.__ModuleLoader__.load({
  id: '@local/opencode-go-usage',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'opencodeGoUsage'
    /** Authenticated Host route served by the plugin's Host half, below the page's base URL. */
    const USAGE_ROUTE = 'api/opencode-go/usage'
    /** Deadline for one usage request; the Host gives up on its own request after 15 s. */
    const REQUEST_TIMEOUT_MS = 25000
    /** How often visible usage is repolled while a surface is mounted. */
    const REFRESH_MS = 60000
    /** Meters, in display order, with the payload keys the Host reports. */
    const METERS = [
      { key: 'rolling', name: 'window5h', short: 'short5h' },
      { key: 'weekly', name: 'weekly', short: 'shortWeekly' },
      { key: 'monthly', name: 'monthly', short: 'shortMonthly' },
    ]

    const DICT = {
      en: {
        nav: 'OpenCode Go',
        intro: 'Usage of the OpenCode Go subscription as the console reports it: the rolling 5-hour window, the weekly window, and the monthly allowance.',
        window5h: '5-hour window',
        weekly: 'Weekly window',
        monthly: 'Monthly allowance',
        short5h: '5h',
        shortWeekly: 'Wk',
        shortMonthly: 'Mo',
        percentUsed: '{percent}% used',
        limited: 'Limit reached',
        resets: 'Resets {time}',
        soon: 'any minute now',
        inMinutes: 'in {count} min',
        inHours: 'in {count} h',
        inDays: 'in {count} d',
        refresh: 'Refresh',
        updated: 'Updated {time}',
        never: 'Not loaded yet',
        loading: 'Loading usage…',
        errorUnknown: 'The usage request failed.',
        errorNoKey: 'No OpenCode Go API key is configured.',
        errorNoKeyHint: 'Set the apiKey field in this plugin row, or save OPENCODE_GO_API_KEY in DSH (Settings › Models) or in the launch environment.',
        errorUnauthorized: 'The OpenCode Go API key was rejected.',
        errorEntitlement: 'The Go subscription is not active for this workspace.',
        errorNetwork: 'Could not reach opencode.ai.',
        errorTimeout: 'The usage request timed out.',
        errorTransport: 'The Harness Host route is unavailable.',
        errorTitle: 'Usage unavailable',
        openConsole: 'Open the console',
        keySource: 'Key from {source}',
        sourceConfig: 'the plugin config',
        sourceEnv: 'OPENCODE_GO_API_KEY',
        sourceStored: 'the saved DSH key',
        dockLabel: 'Go usage',
        dockTitle: 'OpenCode Go usage — click the refresh button to update',
        refreshing: 'Refreshing…',
        staleHint: 'Showing the last successful result; this refresh failed.',
        empty: 'No usage meters were reported.',
      },
      zh: {
        nav: 'OpenCode Go',
        intro: '按控制台口径显示 OpenCode Go 订阅用量：5 小时滚动窗口、每周窗口和每月额度。',
        window5h: '5 小时窗口',
        weekly: '每周窗口',
        monthly: '每月额度',
        short5h: '5h',
        shortWeekly: '周',
        shortMonthly: '月',
        percentUsed: '已用 {percent}%',
        limited: '已达上限',
        resets: '重置于 {time}',
        soon: '即将重置',
        inMinutes: '{count} 分钟后',
        inHours: '{count} 小时后',
        inDays: '{count} 天后',
        refresh: '刷新',
        updated: '更新于 {time}',
        never: '尚未加载',
        loading: '正在获取用量…',
        errorUnknown: '用量请求失败。',
        errorNoKey: '未配置 OpenCode Go API Key。',
        errorNoKeyHint: '在此插件配置中填写 apiKey，或在 DSH 中保存 OPENCODE_GO_API_KEY（设置 › 模型），或通过启动环境变量提供。',
        errorUnauthorized: 'OpenCode Go API Key 被拒绝。',
        errorEntitlement: '此工作区的 Go 订阅未生效。',
        errorNetwork: '无法连接 opencode.ai。',
        errorTimeout: '用量请求超时。',
        errorTransport: '宿主机的用量接口不可用。',
        errorTitle: '用量不可用',
        openConsole: '打开控制台',
        keySource: '密钥来源：{source}',
        sourceConfig: '插件配置',
        sourceEnv: 'OPENCODE_GO_API_KEY',
        sourceStored: '已保存的 DSH 密钥',
        dockLabel: 'Go 用量',
        dockTitle: 'OpenCode Go 用量 — 点击刷新按钮更新',
        refreshing: '刷新中…',
        staleHint: '显示上次成功获取的结果；本次刷新失败。',
        empty: '接口未返回用量数据。',
      },
    }

    const CSS = `
      .ogu-dock {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 10px;
        max-width: 100%;
        padding: 2px 8px;
        font: inherit;
        font-size: 11px;
        line-height: 1.5;
        color: var(--dsw-alias-label-secondary);
      }
      .ogu-brand {
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--dsw-alias-label-primary);
      }
      .ogu-chip { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
      .ogu-track {
        position: relative;
        display: block;
        width: 30px;
        height: 4px;
        border-radius: 999px;
        background: var(--dsw-alias-border-l1);
        overflow: hidden;
      }
      .ogu-fill {
        position: absolute;
        inset: 0 auto 0 0;
        height: 100%;
        border-radius: 999px;
        background: var(--dsw-alias-state-success-primary);
      }
      .ogu-fill-warn { background: var(--dsw-alias-state-warn-primary); }
      .ogu-fill-danger { background: var(--dsw-alias-state-error-primary); }
      .ogu-pct { font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); }
      .ogu-pct-danger { color: var(--dsw-alias-state-error-primary); font-weight: 600; }
      .ogu-message { color: var(--dsw-alias-label-secondary); }
      .ogu-message-danger { color: var(--dsw-alias-state-error-primary); }
      .ogu-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 12px;
        line-height: 1;
        cursor: pointer;
      }
      .ogu-icon:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ogu-icon:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .ogu-icon[disabled] { opacity: 0.55; cursor: default; }
      .ogu-icon svg { display: block; }
      .ogu-stale {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-state-error-primary);
        font-size: 10px;
        font-weight: 700;
        line-height: 1;
      }

      .ogu-section {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 720px;
        color: var(--dsw-alias-label-primary);
      }
      .ogu-title { margin: 0; font-size: 18px; font-weight: 600; }
      .ogu-intro {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
      }
      .ogu-card {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
        border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l1));
        border-radius: var(--dsw-radius-xl, 12px);
        background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1));
      }
      .ogu-meter { display: flex; flex-direction: column; gap: 6px; }
      .ogu-meter-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 13px; }
      .ogu-meter-name { font-weight: 500; }
      .ogu-meter-value { font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }
      .ogu-meter-value-danger { color: var(--dsw-alias-state-error-primary); font-weight: 600; }
      .ogu-bar {
        position: relative;
        height: 8px;
        border-radius: 999px;
        background: var(--dsw-alias-border-l1);
        overflow: hidden;
      }
      .ogu-meter-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
      .ogu-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 1px 7px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: 999px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-state-error-primary);
        font-size: 11px;
        font-weight: 600;
      }
      .ogu-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 10px;
        border-top: 0.5px solid var(--dsw-alias-border-l1);
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
      }
      .ogu-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .ogu-meta-line { overflow-wrap: anywhere; }
      .ogu-button {
        flex: none;
        padding: 4px 10px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: 8px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .ogu-button:hover { background: var(--dsw-alias-bg-base); }
      .ogu-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .ogu-button[disabled] { opacity: 0.55; cursor: default; }
      .ogu-error {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 12px 14px;
        border: 0.5px solid var(--dsw-alias-state-error-primary);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
        font-size: 12px;
        line-height: 1.6;
        color: var(--dsw-alias-label-secondary);
      }
      .ogu-error p { margin: 0; }
      .ogu-error .ogu-button { align-self: flex-start; }
      .ogu-error-title { font-size: 13px; font-weight: 600; color: var(--dsw-alias-state-error-primary); }
      .ogu-mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        overflow-wrap: anywhere;
        color: var(--dsw-alias-label-secondary);
      }
      .ogu-link { color: var(--dsw-alias-brand-primary); text-decoration: underline; text-underline-offset: 2px; }
      .ogu-empty { font-size: 13px; color: var(--dsw-alias-label-secondary); }
      .ogu-hint { font-size: 12px; color: var(--dsw-alias-label-secondary); }
      .ogu-stale-note { margin: 0; font-size: 12px; color: var(--dsw-alias-state-warn-primary); }
    `

    /**
     * Ask the Host route for a usage snapshot through the authenticated page channel.
     * @param force - bypass the Host's short success cache.
     * @returns parsed response envelope.
     */
    async function requestUsage(force) {
      if (typeof globalThis.fetch !== 'function') {
        throw { code: 'transport', message: 'This page cannot reach the Harness Host.', details: {} }
      }
      const relative = force ? `${USAGE_ROUTE}?refresh=1` : USAGE_ROUTE
      const base = globalThis.document !== undefined && typeof globalThis.document.baseURI === 'string'
        ? globalThis.document.baseURI
        : globalThis.location !== undefined ? globalThis.location.href : undefined
      const url = base === undefined ? relative : new URL(relative, base).toString()
      const controller = new AbortController()
      const deadline = globalThis.setTimeout(() => { controller.abort() }, REQUEST_TIMEOUT_MS)
      let response
      try {
        response = await globalThis.fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
          signal: controller.signal,
        })
      } catch (error) {
        if (controller.signal.aborted) {
          throw { code: 'timeout', message: 'The usage request timed out.', details: {} }
        }
        throw error
      } finally {
        globalThis.clearTimeout(deadline)
      }
      if (!response.ok) {
        throw { code: 'transport', message: `The usage route answered HTTP ${response.status}.`, details: { status: response.status } }
      }
      return await response.json()
    }

    /**
     * One shared snapshot source over the Host usage route.
     * @returns store with snapshot source and a forced refresh.
     */
    function createStore() {
      let state = {
        status: 'loading',
        meters: null,
        fetchedAt: null,
        credential: null,
        error: null,
        refreshing: false,
      }
      const listeners = new Set()
      let inflight = null
      let timer = null

      const emit = () => {
        for (const listener of Array.from(listeners)) {
          try {
            listener()
          } catch (error) {
            console.error('opencode-go-usage: listener failed', error)
          }
        }
      }
      const set = (patch) => {
        state = { ...state, ...patch }
        emit()
      }

      const load = ({ force = false } = {}) => {
        if (inflight !== null) return force ? inflight.then(() => load({ force: true })) : inflight
        // Background polls stay silent; only a user-initiated refresh shows its progress.
        if (force) set({ refreshing: true })
        inflight = (async () => {
          try {
            const result = await requestUsage(force === true)
            if (result === null || typeof result !== 'object' || typeof result.ok !== 'boolean') {
              set({ status: 'error', refreshing: false, error: { code: 'transport', message: 'Malformed usage response.', details: {} } })
              return
            }
            if (!result.ok) {
              set({ status: 'error', refreshing: false, error: normalizeError(result.error) })
              return
            }
            const value = result.value !== null && typeof result.value === 'object' ? result.value : {}
            set({
              status: 'ready',
              refreshing: false,
              error: null,
              meters: value.meters !== null && typeof value.meters === 'object' ? value.meters : null,
              fetchedAt: typeof value.fetchedAt === 'string' ? value.fetchedAt : null,
              credential: value.credential !== null && typeof value.credential === 'object' ? value.credential : null,
            })
          } catch (error) {
            set({ status: 'error', refreshing: false, error: normalizeError(error) })
          } finally {
            inflight = null
          }
        })()
        return inflight
      }

      // A rejected key or an inactive subscription cannot heal within a minute, so
      // those states are retried five times less often; everything else polls fast.
      const TERMINAL_CODES = { unauthorized: true, entitlement: true, 'no-key': true }
      const nextDelay = () => (state.error !== null && TERMINAL_CODES[state.error.code] === true ? REFRESH_MS * 5 : REFRESH_MS)
      const isHidden = () => globalThis.document !== undefined && globalThis.document.visibilityState === 'hidden'
      const schedule = () => {
        if (timer !== null || listeners.size === 0) return
        timer = globalThis.setTimeout(() => {
          timer = null
          if (listeners.size === 0) return
          if (isHidden()) {
            schedule()
            return
          }
          void Promise.resolve(load()).finally(() => { schedule() })
        }, nextDelay())
      }
      const start = () => {
        void load().finally(() => { schedule() })
      }
      const stop = () => {
        if (timer !== null) {
          globalThis.clearTimeout(timer)
          timer = null
        }
      }
      const subscribe = (listener) => {
        listeners.add(listener)
        if (listeners.size === 1) start()
        return () => {
          listeners.delete(listener)
          if (listeners.size === 0) stop()
        }
      }

      return {
        source: { getSnapshot: () => state, subscribe },
        load,
      }
    }

    function normalizeError(error) {
      if (error !== null && typeof error === 'object'
        && typeof error.code === 'string' && typeof error.message === 'string') {
        return {
          code: error.code,
          message: error.message,
          details: error.details !== null && typeof error.details === 'object' ? error.details : {},
        }
      }
      return {
        code: 'unknown',
        message: error instanceof Error ? error.message : String(error),
        details: {},
      }
    }

    /**
     * Subscribe a component to the store snapshot.
     * @param source - snapshot source.
     * @returns latest state.
     */
    function useUsage(source) {
      const [snapshot, setSnapshot] = React.useState(source.getSnapshot())
      React.useEffect(() => {
        setSnapshot(source.getSnapshot())
        return source.subscribe(() => setSnapshot(source.getSnapshot()))
      }, [source])
      return snapshot
    }

    function meterList(t) {
      return METERS.map((meter) => ({ key: meter.key, name: t(meter.name), short: t(meter.short) }))
    }

    function toneOf(meter) {
      if (meter === undefined || meter === null) return 'ok'
      if (meter.status === 'rate-limited' || meter.percent >= 100) return 'danger'
      if (meter.percent >= 85) return 'warn'
      return 'ok'
    }

    function fillClass(tone) {
      if (tone === 'danger') return 'ogu-fill ogu-fill-danger'
      if (tone === 'warn') return 'ogu-fill ogu-fill-warn'
      return 'ogu-fill'
    }

    function formatTime(iso, locale) {
      if (typeof iso !== 'string' || iso === '') return null
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return null
      try {
        const sameYear = date.getFullYear() === new Date().getFullYear()
        return new Intl.DateTimeFormat(locale, {
          ...(sameYear ? {} : { year: 'numeric' }),
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(date)
      } catch {
        return date.toISOString().slice(0, 16).replace('T', ' ')
      }
    }

    function formatRelative(iso, t) {
      if (typeof iso !== 'string' || iso === '') return null
      const target = new Date(iso).getTime()
      if (Number.isNaN(target)) return null
      const delta = target - Date.now()
      if (delta <= 0) return t('soon')
      const minutes = Math.round(delta / 60000)
      if (minutes < 60) return t('inMinutes', { count: Math.max(1, minutes) })
      const hours = Math.round(minutes / 60)
      if (hours < 36) return t('inHours', { count: hours })
      return t('inDays', { count: Math.round(hours / 24) })
    }

    function resetText(meter, t) {
      if (meter === undefined || meter === null || meter.resetsAt === null) return null
      const absolute = formatTime(meter.resetsAt)
      if (absolute === null) return null
      const relative = formatRelative(meter.resetsAt, t)
      return relative === null ? t('resets', { time: absolute }) : `${t('resets', { time: absolute })} · ${relative}`
    }

    function errorSummary(error, t) {
      const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : 'unknown'
      const message = error !== null && typeof error === 'object' && typeof error.message === 'string' ? error.message : ''
      const details = error !== null && typeof error === 'object' && error.details !== null && typeof error.details === 'object' ? error.details : {}
      let reason = t('errorUnknown')
      let hint = null
      if (code === 'no-key') {
        reason = t('errorNoKey')
        hint = t('errorNoKeyHint')
      } else if (code === 'unauthorized') {
        reason = t('errorUnauthorized')
      } else if (code === 'entitlement') {
        reason = t('errorEntitlement')
      } else if (code === 'network') {
        reason = t('errorNetwork')
      } else if (code === 'timeout') {
        reason = t('errorTimeout')
      } else if (code === 'transport') {
        reason = t('errorTransport')
      }
      const searched = Array.isArray(details.searched) ? details.searched.filter((entry) => typeof entry === 'string') : null
      return {
        code,
        reason,
        hint,
        message,
        searched,
        consoleUrl: typeof details.consoleUrl === 'string'
          ? details.consoleUrl
          : (code === 'entitlement' ? 'https://opencode.ai/console/go' : null),
      }
    }

    function sourceLabel(credential, t) {
      if (credential === null || typeof credential !== 'object') return null
      if (credential.source === 'config') return t('sourceConfig')
      if (credential.source === 'env') return t('sourceEnv')
      if (credential.source === 'stored') return t('sourceStored')
      return null
    }

    function statusText(state, t) {
      if (state.status === 'loading') return t('loading')
      if (state.status === 'error') return errorSummary(state.error, t).reason
      return null
    }

    /** Refresh glyph drawn as paths so it renders the same on every platform. */
    function RefreshIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 12, height: 12, 'aria-hidden': true, focusable: 'false',
      },
      h('path', {
        d: 'M13.1 8a5.1 5.1 0 1 1-1.5-3.6',
        fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round',
      }),
      h('path', {
        d: 'M13.3 2.7v2.6h-2.6',
        fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }))
    }

    /**
     * Compact ambient strip below the composer.
     * @param props - localized t, snapshot source, refresh callback.
     * @returns the strip.
     */
    function UsageDock({ t, source, refresh, formatWhen }) {
      const state = useUsage(source)
      const meters = meterList(t)
      const rows = state.meters === null
        ? []
        : meters.filter((meter) => state.meters[meter.key] !== null && typeof state.meters[meter.key] === 'object')
      const available = rows.length > 0
      const busy = state.refreshing

      const tooltip = available
        ? [t('dockTitle'), ...rows.map((meter) => {
          const data = state.meters[meter.key]
          const reset = resetText(data, t)
          return reset === null ? `${meter.name} ${data.percent}%` : `${meter.name} ${data.percent}% · ${reset}`
        })].join('\n')
        : t('dockTitle')

      const button = h('button', {
        type: 'button',
        className: 'ogu-icon',
        title: t('refresh'),
        'aria-label': t('refresh'),
        disabled: busy,
        onClick: () => { refresh() },
      }, busy ? '…' : h(RefreshIcon))

      const failure = state.status === 'error' ? errorSummary(state.error, t) : null
      // Ambient space is borrowed from the composer: show nothing until there is
      // something to say, and nothing permanent for a machine with no Go key —
      // the Settings page still explains how to add one.
      if (!available && (state.status === 'loading' || (state.error !== null && state.error.code === 'no-key'))) return null

      if (!available) {
        const text = statusText(state, t)
        return h('div', {
          className: 'ogu-dock',
          role: 'group',
          'aria-label': t('nav'),
          title: tooltip,
        },
        h('style', { key: 'ogu-styles' }, CSS),
        h('span', { className: 'ogu-brand' }, t('dockLabel')),
        h('span', {
          className: state.status === 'error' ? 'ogu-message ogu-message-danger' : 'ogu-message',
          role: 'status',
        }, text === null ? t('errorUnknown') : text),
        failure === null || failure.consoleUrl === null
          ? null
          : h('a', {
            className: 'ogu-link',
            href: failure.consoleUrl,
            target: '_blank',
            rel: 'noreferrer noopener',
          }, t('openConsole')),
        button)
      }

      return h('div', {
        className: 'ogu-dock',
        role: 'group',
        'aria-label': t('nav'),
        title: tooltip,
      },
      h('style', { key: 'ogu-styles' }, CSS),
      h('span', { className: 'ogu-brand' }, t('dockLabel')),
      ...rows.map((meter) => {
        const data = state.meters[meter.key]
        const tone = toneOf(data)
        const reset = resetText(data, t)
        const label = data.status === 'rate-limited'
          ? `${meter.name} ${data.percent}% ${t('limited')}`
          : `${meter.name} ${data.percent}%`
        return h('span', {
          className: 'ogu-chip',
          key: meter.key,
          role: 'group',
          'aria-label': reset === null ? label : `${label} · ${reset}`,
          title: reset === null ? label : `${label}\n${reset}`,
        },
        h('span', null, meter.short),
        h('span', { className: 'ogu-track' },
          h('span', { className: fillClass(tone), style: { width: `${data.percent}%` } })),
        h('span', { className: tone === 'danger' ? 'ogu-pct ogu-pct-danger' : 'ogu-pct' }, `${data.percent}%`),
        data.status === 'rate-limited' ? h('span', { className: 'ogu-pct ogu-pct-danger' }, '!') : null)
      }),
      // Stale numbers stay useful, but they must not look current.
      failure === null ? null : h('span', {
        className: 'ogu-stale',
        title: failure.reason,
        'aria-label': failure.reason,
        role: 'status',
      }, '!'),
      button)
    }

    /**
     * Full settings page with one meter row per window.
     * @param props - localized t, snapshot source, refresh callback.
     * @returns the settings section.
     */
    function UsageSection({ t, source, refresh, formatWhen }) {
      const state = useUsage(source)
      const meters = meterList(t)
      const rows = state.meters === null
        ? []
        : meters.filter((meter) => state.meters[meter.key] !== null && typeof state.meters[meter.key] === 'object')
      const summary = state.status === 'error' ? errorSummary(state.error, t) : null
      const updated = state.fetchedAt === null ? null : formatWhen(state.fetchedAt)
      const origin = sourceLabel(state.credential, t)
      const busy = state.refreshing

      return h('section', { className: 'ogu-section' },
        h('style', { key: 'ogu-styles' }, CSS),
        h('h2', { className: 'ogu-title' }, t('nav')),
        h('p', { className: 'ogu-intro' }, t('intro')),
        summary === null || rows.length === 0 ? null : h('p', { className: 'ogu-stale-note' }, t('staleHint')),
        summary === null ? null : h('div', { className: 'ogu-error', role: 'alert' },
          h('p', { className: 'ogu-error-title' }, t('errorTitle')),
          h('p', null, summary.reason),
          summary.hint === null ? null : h('p', { className: 'ogu-hint' }, summary.hint),
          summary.searched === null ? null : h('p', { className: 'ogu-mono' }, summary.searched.join('\n')),
          summary.message === '' || summary.code === 'no-key'
            ? null
            : h('p', { className: 'ogu-mono' }, summary.message),
          summary.consoleUrl === null
            ? null
            : h('p', null, h('a', {
              className: 'ogu-link',
              href: summary.consoleUrl,
              target: '_blank',
              rel: 'noreferrer noopener',
            }, t('openConsole'))),
          rows.length === 0
            ? h('button', {
              type: 'button',
              className: 'ogu-button',
              disabled: busy,
              onClick: () => { refresh() },
            }, busy ? t('refreshing') : t('refresh'))
            : null),
        rows.length === 0 && summary !== null ? null : h('div', { className: 'ogu-card' },
          rows.length === 0 && summary === null
            ? h('p', { className: 'ogu-empty' }, t('loading'))
            : null,
          ...rows.map((meter) => {
            const data = state.meters[meter.key]
            const tone = toneOf(data)
            const reset = resetText(data, t)
            const percent = Math.min(100, Math.max(0, Math.round(data.percent)))
            return h('div', { className: 'ogu-meter', key: meter.key },
              h('div', { className: 'ogu-meter-head' },
                h('span', { className: 'ogu-meter-name' }, meter.name),
                h('span', {
                  className: tone === 'danger' ? 'ogu-meter-value ogu-meter-value-danger' : 'ogu-meter-value',
                }, t('percentUsed', { percent }))),
              h('div', {
                className: 'ogu-bar',
                role: 'progressbar',
                'aria-label': meter.name,
                'aria-valuemin': 0,
                'aria-valuemax': 100,
                'aria-valuenow': percent,
                'aria-valuetext': t('percentUsed', { percent }),
              }, h('div', { className: fillClass(tone), style: { width: `${percent}%` } })),
              h('div', { className: 'ogu-meter-foot' },
                data.status === 'rate-limited' ? h('span', { className: 'ogu-tag' }, t('limited')) : h('span', null),
                reset === null ? h('span', null) : h('span', null, reset)))
          }),
          h('div', { className: 'ogu-footer' },
            h('div', { className: 'ogu-meta' },
              h('span', { className: 'ogu-meta-line' },
                updated === null ? (summary === null ? t('never') : '') : t('updated', { time: updated })),
              origin === null ? null : h('span', { className: 'ogu-meta-line' }, t('keySource', { source: origin }))),
            h('button', {
              type: 'button',
              className: 'ogu-button',
              disabled: busy,
              onClick: () => { refresh() },
            }, busy ? t('refreshing') : t('refresh')))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, DICT), 'opencode-go-usage: dictionaries')

        const store = createStore()
        const activeLocale = () => {
          try {
            const snapshot = ctx.locale.getLocale()
            return snapshot !== undefined && snapshot !== null && typeof snapshot.active === 'string'
              ? snapshot.active
              : undefined
          } catch {
            return undefined
          }
        }
        const face = {
          source: store.source,
          refresh: () => { void store.load({ force: true }) },
          formatWhen: (iso) => formatTime(iso, activeLocale()),
        }

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'opencode-go-usage',
          order: 20,
          label: () => t('nav'),
          locale: NS,
          inject: () => face,
        }, UsageDock))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'opencode-go-usage',
          order: 30,
          label: () => t('nav'),
          locale: NS,
          inject: () => face,
        }, UsageSection))
      },
    }
  },
})
