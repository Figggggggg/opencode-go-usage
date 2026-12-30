window.__ModuleLoader__.load({
  id: '@local/opencode-go-usage',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'opencodeGoUsage'
    /** Authenticated Host route served by the plugin's Host half, below the page's base URL. */
    const USAGE_ROUTE = 'api/opencode-go/usage'
    const DETAILS_ROUTE = 'api/opencode-go/details'
    /** Deadline for one usage request; the Host gives up on its own request after 15 s. */
    const REQUEST_TIMEOUT_MS = 25000
    /** How often visible usage is repolled while a surface is mounted. */
    const REFRESH_MS = 60000
    const BILLING_URL = 'https://opencode.ai/console'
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
        openConsole: 'Open the Console',
        keySource: 'Key from {source}',
        sourceConfig: 'the plugin config',
        sourceEnv: 'OPENCODE_GO_API_KEY',
        sourceStored: 'the saved DSH key',
        dockLabel: 'Go usage',
        dockTitle: 'OpenCode Go usage — click the refresh button to update',
        refreshing: 'Refreshing…',
        staleHint: 'Showing the last successful result; this refresh failed.',
        empty: 'No usage meters were reported.',
        details: 'Billing details',
        loadingDetails: 'Loading billing details…',
        refreshingDetails: 'Refreshing billing details…',
        openDetails: 'View billing details',
        closeDetails: 'Close billing details',
        detailsNote: 'Subscription and payment information comes from the OpenCode Console. Missing fields are not treated as zero.',
        renewal: 'Subscription & next charge',
        renewalHint: 'Renews when the paid term ends; this is not the monthly usage reset.',
        renewalDate: 'Next renewal date',
        endsCancelled: 'Access ends',
        autoRenew: 'Auto-renewal',
        on: 'On',
        off: 'Off (access continues until paid term ends)',
        renewalBlocked: 'Needs attention',
        renewalStatus: 'Renewal charge',
        pendingCharge: 'Pending',
        retryAt: 'Next renewal retry',
        scheduledAmount: 'Next charge',
        amountNotReturned: 'Not reported by OpenCode',
        amountHint: 'Only displayed when Console reports an upcoming checkout amount. List prices and usage-meter amounts are not billing charges.',
        discount: 'Renewal discount',
        paymentMethod: 'Payment method',
        payingWithCredit: 'Credit (deducted at renewal)',
        payments: 'Payment & top-up history',
        paymentsHint: 'Console invoice and payment records; subscription renewals and credit top-ups may both appear here.',
        paidAt: 'Paid at',
        statusLabel: 'Status',
        invoiceNumber: 'Invoice {number}',
        pastInvoice: 'View invoice',
        pastReceipt: 'Download receipt',
        noInvoices: 'No invoice or payment records returned by Console.',
        invoicesTruncated: 'Showing the first {count} billing records.',
        invoicesRenderScope: 'The API returns another billing record format for some plan payments (often credit invoices with only an invoice number). Those are not rendered here; open the Console for the complete list.',
        noAmount: 'Amount not provided',
        detailUpdated: 'Billing information updated: {time}',
        consoleOnly: 'Detailed billing is unavailable in this configuration. View it in OpenCode Console.',
        detailsDenied: 'The Console endpoints rejected this key for subscription or billing details. Usage percentages remain available.',
        detailsForbidden: 'This key or workspace is not allowed to read these billing details.',
        detailsRateLimited: 'Console rate-limited the billing request. Try again later.',
        detailsInvalid: 'Console returned billing data in an unexpected format.',
        unknown: 'Not provided',
        paymentCredit: 'Credit top-up',
        paymentRecord: 'Payment record',
        paymentGo: 'Go subscription',
        paymentRenewal: 'Go renewal',
        paymentUpgrade: 'Go upgrade',
        paymentAutoTopup: 'Automatic top-up',
        detailsTimeout: 'The Console request timed out.',
        detailsNetwork: 'The Host could not reach the Console.',
        detailsFailed: 'The Console request failed.',
        openDetailsLink: 'Open OpenCode Console',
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
        openConsole: '打开 OpenCode Console',
        keySource: '密钥来源：{source}',
        sourceConfig: '插件配置',
        sourceEnv: 'OPENCODE_GO_API_KEY',
        sourceStored: '已保存的 DSH 密钥',
        dockLabel: 'Go 用量',
        dockTitle: 'OpenCode Go 用量 — 点击刷新按钮更新',
        refreshing: '刷新中…',
        staleHint: '显示上次成功获取的结果；本次刷新失败。',
        empty: '接口未返回用量数据。',
        details: '账单详情',
        loadingDetails: '正在获取账单详情…',
        refreshingDetails: '正在刷新账单详情…',
        openDetails: '查看账单详情',
        closeDetails: '关闭账单详情',
        detailsNote: '订阅和账单信息取自 OpenCode Console；未获取的字段不会当作零金额。',
        renewal: '订阅与续费',
        renewalHint: '这里显示当前付费周期的续费时间，不是每月用量重置时间。',
        renewalDate: '下次续费日期',
        endsCancelled: '到期时间',
        autoRenew: '自动续费',
        on: '开启',
        off: '关闭（已付费周期结束后停止）',
        renewalBlocked: '需要处理',
        renewalStatus: '续费扣款',
        pendingCharge: '处理中',
        retryAt: '下次续费重试',
        scheduledAmount: '应扣金额',
        amountNotReturned: 'OpenCode 未提供',
        amountHint: '只有 Console 提供了下一笔结账金额才会显示；套餐标价与用量额度不等同于实际扣款。',
        discount: '续费抵扣',
        paymentMethod: '付款方式',
        payingWithCredit: 'Credit（续费时从工作区余额扣除）',
        payments: '支付与充值记录',
        paymentsHint: '取自 Console 的发票与支付记录，订阅续费及工作区余额充值均可能包含在内。',
        paidAt: '支付时间',
        statusLabel: '状态',
        invoiceNumber: '发票 {number}',
        pastInvoice: '查看发票',
        pastReceipt: '下载收据',
        noInvoices: 'Console 未返回可用的发票或支付记录。',
        invoicesTruncated: '仅显示最近的 {count} 条账单记录。',
        invoicesRenderScope: '部分套餐支付的账单是另一种记录格式（例如含发票号但无 JSON 的 credit invoice），这里未显示；请在 Console 查看完整列表。',
        noAmount: '未提供金额',
        detailUpdated: '账单信息更新于 {time}',
        consoleOnly: '当前配置不支持读取账单详情，请在 OpenCode Console 中查看。',
        detailsDenied: 'Console 的订阅或账单接口未接受当前密钥，用量百分比仍可使用。',
        detailsForbidden: '当前密钥或工作区无权读取这些账单详情。',
        detailsRateLimited: 'Console 对账单请求限流，请稍后重试。',
        detailsInvalid: 'Console 返回的账单数据格式与预期不符。',
        unknown: '未提供',
        paymentCredit: '余额充值',
        paymentRecord: '支付记录',
        paymentGo: 'Go 订阅',
        paymentRenewal: 'Go 续费',
        paymentUpgrade: 'Go 套餐升级',
        paymentAutoTopup: '自动充值',
        detailsTimeout: 'Console 请求超时。',
        detailsNetwork: 'Host 无法连接 Console。',
        detailsFailed: 'Console 请求失败。',
        openDetailsLink: '打开 OpenCode Console',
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
      .ogu-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 10px;
        border: 0;
        border-radius: 5px;
        padding: 2px 4px;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .ogu-trigger:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ogu-trigger:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .ogu-dialog {
        width: min(580px, calc(100vw - 32px));
        max-height: min(90vh, 760px);
        padding: 0;
        overflow: hidden;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
      }
      .ogu-dialog::backdrop { background: rgba(0, 0, 0, 0.44); }
      .ogu-dialog-shell { display: flex; flex-direction: column; max-height: min(90vh, 760px); font: inherit; font-size: 13px; line-height: 1.55; }
      .ogu-dialog-header, .ogu-dialog-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 20px;
      }
      .ogu-dialog-header { border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
      .ogu-dialog-title { margin: 0; font-size: 16px; line-height: 1.4; font-weight: 600; }
      .ogu-dialog-body { display: flex; flex-direction: column; gap: 18px; padding: 16px 20px; overflow: auto; overscroll-behavior: contain; }
      .ogu-detail-section h3 { margin: 0 0 10px; font-size: 13px; font-weight: 600; }
      .ogu-detail-section p { margin: 0; }
      .ogu-detail-panel {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px 14px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: 10px;
        background: var(--dsw-alias-bg-base);
      }
      .ogu-fields { display: grid; grid-template-columns: minmax(95px, max-content) minmax(0, 1fr); gap: 7px 16px; margin: 0; }
      .ogu-fields dt { color: var(--dsw-alias-label-secondary); }
      .ogu-fields dd { margin: 0; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
      .ogu-detail-note { color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ogu-detail-warning { color: var(--dsw-alias-state-warn-primary); }
      .ogu-invoices { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }
      .ogu-invoice {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: 9px;
        background: var(--dsw-alias-bg-base);
      }
      .ogu-invoice-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; overflow-wrap: anywhere; }
      .ogu-invoice-time { color: var(--dsw-alias-label-secondary); font-size: 12px; font-variant-numeric: tabular-nums; }
      .ogu-invoice-amount { font-weight: 600; }
      .ogu-invoice-links { display: flex; gap: 12px; font-size: 12px; }
      .ogu-dialog-footer { border-top: 0.5px solid var(--dsw-alias-border-l1); }
      .ogu-dialog-footer .ogu-link { font-size: 12px; }
    `

    /**
     * Ask a Host route through the authenticated page channel.
     * @param route - relative Host route.
     * @param force - bypass the Host's short success cache.
     * @returns parsed response envelope.
     */
    async function requestHost(route, force) {
      if (typeof globalThis.fetch !== 'function') {
        throw { code: 'transport', message: 'This page cannot reach the Harness Host.', details: {} }
      }
      const relative = force ? `${route}?refresh=1` : route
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
          throw { code: 'timeout', message: 'The request timed out.', details: {} }
        }
        throw error
      } finally {
        globalThis.clearTimeout(deadline)
      }
      if (!response.ok) {
        throw { code: 'transport', message: `The Host route answered HTTP ${response.status}.`, details: { status: response.status } }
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
        details: null,
        detailsStatus: 'idle',
        detailsError: null,
        detailsRefreshing: false,
        error: null,
        refreshing: false,
      }
      const listeners = new Set()
      let inflight = null
      let detailsInflight = null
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
            const result = await requestHost(USAGE_ROUTE, force === true)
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

      // Billing details are requested only on demand; usage polling never waits for them.
      const loadDetails = ({ force = false } = {}) => {
        if (detailsInflight !== null) return force ? detailsInflight.then(() => loadDetails({ force: true })) : detailsInflight
        if (state.details !== null) set({ detailsRefreshing: true })
        else if (state.details === null) set({ detailsStatus: 'loading', detailsError: null })
        detailsInflight = (async () => {
          try {
            const result = await requestHost(DETAILS_ROUTE, force === true)
            if (result === null || typeof result !== 'object' || typeof result.ok !== 'boolean') {
              set({
                detailsStatus: 'error', detailsRefreshing: false,
                detailsError: { code: 'transport', message: 'Malformed billing response.', details: {} },
              })
              return
            }
            if (!result.ok) {
              set({ detailsStatus: 'error', detailsRefreshing: false, detailsError: normalizeError(result.error) })
              return
            }
            const value = result.value !== null && typeof result.value === 'object' ? result.value : {}
            set({
              details: value,
              detailsStatus: 'ready',
              detailsError: null,
              detailsRefreshing: false,
            })
          } catch (error) {
            set({ detailsStatus: 'error', detailsRefreshing: false, detailsError: normalizeError(error) })
          } finally {
            detailsInflight = null
          }
        })()
        return detailsInflight
      }

      const refreshAll = () => {
        const usage = load({ force: true })
        if (state.details !== null || state.detailsStatus !== 'idle') {
          void loadDetails({ force: true })
        }
        return usage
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
        loadDetails,
        refreshAll,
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
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M13.3 2.7v2.6h-2.6',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function formatDetailTime(iso, locale) {
      if (typeof iso !== 'string' || Number.isNaN(new Date(iso).getTime())) return '—'
      try {
        return new Intl.DateTimeFormat(locale, {
          year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
        }).format(new Date(iso))
      } catch {
        return new Date(iso).toLocaleString()
      }
    }

    function formatMoney(amount, currency, locale) {
      if (!Number.isFinite(amount) || typeof currency !== 'string' || !/^[a-z]{3}$/iu.test(currency)) return null
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency: currency.toUpperCase() }).format(amount)
      } catch {
        return `${amount.toFixed(2)} ${currency.toUpperCase()}`
      }
    }

    function paymentLabel(purpose, t) {
      if (purpose === null || purpose === '') return t('paymentRecord')
      if (/renew/iu.test(purpose)) return t('paymentRenewal')
      if (/upgrade/iu.test(purpose)) return t('paymentUpgrade')
      if (/auto.*(top|recharge)/iu.test(purpose)) return t('paymentAutoTopup')
      if (/credit|top.?up/iu.test(purpose)) return t('paymentCredit')
      if (/^go([-_](plus|teams))?$/iu.test(purpose)) return t('paymentGo')
      return purpose.replace(/[-_]+/gu, ' ')
    }

    function detailsFieldError(reason, t) {
      if (reason === 'no-key') return t('errorNoKey')
      if (reason === 'denied' || reason === 'unauthorized') return t('detailsDenied')
      if (reason === 'forbidden') return t('detailsForbidden')
      if (reason === 'rate-limited') return t('detailsRateLimited')
      if (reason === 'unsupported') return t('consoleOnly')
      if (reason === 'timeout') return t('detailsTimeout')
      if (reason === 'network') return t('detailsNetwork')
      return t('detailsInvalid')
    }

    function detailsRequestError(error, t) {
      if (error?.code === 'no-key') return t('errorNoKey')
      if (error?.code === 'network') return t('detailsNetwork')
      if (error?.code === 'timeout') return t('detailsTimeout')
      if (error?.code === 'transport') return t('detailsFailed')
      return t('detailsFailed')
    }

    function DetailsDialog({ t, state, onClose, locale }) {
      const reference = React.useRef(null)
      const closeButton = React.useRef(null)
      const titleId = 'ogu-details-' + React.useId().replace(/:/gu, '')
      React.useEffect(() => {
        const dialog = reference.current
        if (dialog === null) return undefined
        if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal() }
        else dialog.setAttribute('open', '')
        if (closeButton.current !== null && typeof closeButton.current.focus === 'function') closeButton.current.focus()
        return () => {
          if (dialog.open && typeof dialog.close === 'function') dialog.close()
          else dialog.removeAttribute('open')
        }
      }, [])
      const details = state.details
      const loading = details === null && state.detailsError === null
      const renewal = details?.renewal ?? null
      const invoices = details?.invoices ?? null
      const bothDenied = details !== null && renewal === null && invoices === null
        && details.renewalError === 'denied' && details.invoicesError === 'denied'
      const bothUnavailable = details !== null && renewal === null && invoices === null
        && ['unsupported', 'no-key'].includes(details.renewalError) && ['unsupported', 'no-key'].includes(details.invoicesError)
      const note = (text, warning = false) => h('p', {
        className: warning ? 'ogu-detail-note ogu-detail-warning' : 'ogu-detail-note', role: warning ? 'alert' : undefined,
      }, text)
      const line = (label, value) => [h('dt', { key: label + '-label' }, label), h('dd', { key: label + '-value' }, value)]
      const section = (title, ...children) => children.length === 0 ? null : h('section', { className: 'ogu-detail-section' },
        h('h3', null, title), h('div', { className: 'ogu-detail-panel' }, ...children))
      const date = (iso) => formatDetailTime(iso, locale)
      const money = (value, currency) => value === null ? null : formatMoney(value, currency, locale) || String(value)
      const docLink = (href, label, key = label) => typeof href === 'string' && href.startsWith('https://')
        ? h('a', { key, className: 'ogu-link', href, target: '_blank', rel: 'noreferrer noopener' }, label)
        : null
      const halted = renewal?.renewalStopped === true
      const renewalFields = renewal === null ? [] : [
        ...(halted
          ? [line(t('endsCancelled'), renewal.accessEndsAt ? date(renewal.accessEndsAt) : t('unknown'))]
          : [line(t('renewalDate'), renewal.termAt ? date(renewal.termAt) : t('unknown'))]),
        ...(!halted && renewal.accessEndsAt && renewal.accessEndsAt !== renewal.termAt
          ? [line(t('endsCancelled'), date(renewal.accessEndsAt))] : []),
        line(t('autoRenew'), renewal.autoRenew === true ? t('on') : renewal.autoRenew === false ? t('off') : t('unknown')),
        ...(renewal.nextAmount !== null
          ? [line(t('scheduledAmount'), money(renewal.nextAmount.amount, renewal.nextAmount.currency) || t('unknown'))]
          : halted || renewal.blocked ? [] : [line(t('scheduledAmount'), t('amountNotReturned'))]),
        ...(renewal.discount !== null
          ? [line(t('discount'), money(renewal.discount.amount, renewal.discount.currency) || t('unknown'))] : []),
        ...(renewal.method === 'credit'
          ? [line(t('paymentMethod'), t('payingWithCredit'))]
          : renewal.method !== null ? [line(t('paymentMethod'), renewal.method)] : []),
        ...(renewal.blocked
          ? [line(t('renewalStatus'), t('renewalBlocked'))]
          : renewal.renewalPending === true ? [line(t('renewalStatus'), t('pendingCharge'))] : []),
        ...(renewal.retryAt ? [line(t('retryAt'), date(renewal.retryAt))] : []),
      ]
      const invoiceLinks = (row) => [
        docLink(row.invoiceUrl, t('pastInvoice'), 'hosted'),
        docLink(row.pdfUrl, t('pastReceipt'), 'pdf'),
      ].filter(Boolean)
      const history = invoices === null
        ? note(detailsFieldError(details?.invoicesError ?? 'failed', t), true)
        : invoices.entries.length === 0
          ? note(invoices.invoiceNumberOnlyCount > 0 ? t('invoicesRenderScope') : t('noInvoices'))
          : h(React.Fragment, null,
            h('ul', { className: 'ogu-invoices' }, ...invoices.entries.map((row, index) => {
              const amount = money(row.amount, row.currency)
              const links = invoiceLinks(row)
              const timing = row.paidAt
                ? `${t('paidAt')} · ${date(row.paidAt)}${row.status && row.status !== 'paid' ? ` · ${row.status}` : ''}`
                : `${t('statusLabel')} · ${row.status || t('unknown')}`
              return h('li', { className: 'ogu-invoice', key: row.id || `${row.invoiceNumber || 'entry'}-${row.paidAt || 'undated'}-${index}` },
                h('div', { className: 'ogu-invoice-main' },
                  h('span', { className: 'ogu-invoice-amount' }, `${paymentLabel(row.purpose, t)} · ${amount || t('noAmount')}`),
                  h('span', { className: 'ogu-invoice-time' }, timing),
                  row.invoiceNumber ? h('span', { className: 'ogu-detail-note' }, t('invoiceNumber', { number: row.invoiceNumber })) : null,
                ),
                links.length === 0 ? null : h('div', { className: 'ogu-invoice-links' }, ...links))
            })),
            invoices.truncated ? note(t('invoicesTruncated', { count: invoices.entries.length })) : null,
            invoices.invoiceNumberOnlyCount > 0 && invoices.entries.length > 0 ? note(t('invoicesRenderScope')) : null)
      return h('dialog', {
        ref: reference,
        className: 'ogu-dialog',
        'aria-labelledby': titleId,
        onCancel: (event) => { event.preventDefault(); onClose() },
        onClick: (event) => { if (event.target === event.currentTarget) onClose() },
      }, h('div', { className: 'ogu-dialog-shell', onClick: (event) => { event.stopPropagation() } },
        h('div', { className: 'ogu-dialog-header' },
          h('h2', { id: titleId, className: 'ogu-dialog-title' }, t('details')),
          h('button', { ref: closeButton, type: 'button', className: 'ogu-icon', 'aria-label': t('closeDetails'), title: t('closeDetails'), onClick: onClose }, '×')),
        h('div', { className: 'ogu-dialog-body' },
          note(details === null
            ? (loading ? t('loadingDetails') : t('detailsNote'))
            : t('detailUpdated', { time: date(details.fetchedAt) })),
          state.detailsRefreshing ? note(t('refreshingDetails')) : null,
          state.detailsError !== null ? note(detailsRequestError(state.detailsError, t), true) : null,
          details === null ? null : bothDenied ? note(t('detailsDenied'), true)
            : bothUnavailable ? note(t('consoleOnly'), true)
            : h(React.Fragment, null,
              section(t('renewal'),
                renewal === null
                  ? note(detailsFieldError(details?.renewalError ?? 'failed', t), true)
                  : h(React.Fragment, null,
                    h('dl', { className: 'ogu-fields' }, ...renewalFields),
                    note(t('amountHint')),
                    note(t('renewalHint')))),
              section(t('payments'), note(t('paymentsHint')), history)),
        ),
        h('div', { className: 'ogu-dialog-footer' },
          docLink(BILLING_URL, t('openDetailsLink')),
          h('button', { type: 'button', className: 'ogu-button', onClick: onClose }, t('closeDetails')),
        )))
    }

    /**
     * Compact ambient strip below the composer.
     * @param props - localized t, snapshot source, refresh callback.
     * @returns the strip.
     */
    function UsageDock({ t, source, refresh, formatWhen, loadDetails }) {
      const state = useUsage(source)
      const meters = meterList(t)
      const rows = state.meters === null
        ? []
        : meters.filter((meter) => state.meters[meter.key] !== null && typeof state.meters[meter.key] === 'object')
      const available = rows.length > 0
      const busy = state.refreshing
      const [detailsOpen, setDetailsOpen] = React.useState(false)
      const openDetails = () => { setDetailsOpen(true); loadDetails?.() }
      const disclosure = detailsOpen && (available || state.status === 'error')
        ? h(DetailsDialog, { t, state, locale: formatWhen.locale?.(), onClose: () => { setDetailsOpen(false) } })
        : null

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
        h('button', { type: 'button', className: 'ogu-brand ogu-trigger', title: t('openDetails'), 'aria-haspopup': 'dialog', 'aria-expanded': disclosure !== null, onClick: openDetails }, t('dockLabel')),
        h('span', {
          className: state.status === 'error' ? 'ogu-message ogu-message-danger' : 'ogu-message',
          role: 'status',
        }, text === null ? t('errorUnknown') : text),
        disclosure,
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
      h('button', {
        type: 'button', className: 'ogu-trigger', title: t('openDetails'),
        'aria-haspopup': 'dialog', 'aria-expanded': disclosure !== null, onClick: openDetails,
      },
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
      })),
      // Stale numbers stay useful, but they must not look current.
      failure === null ? null : h('span', {
        className: 'ogu-stale',
        title: failure.reason,
        'aria-label': failure.reason,
        role: 'status',
      }, '!'),
      button,
      disclosure)
    }

    /**
     * Full settings page with one meter row per window.
     * @param props - localized t, snapshot source, refresh callback.
     * @returns the settings section.
     */
    function UsageSection({ t, source, refresh, formatWhen, loadDetails }) {
      const state = useUsage(source)
      const [detailsOpen, setDetailsOpen] = React.useState(false)
      const openDetails = () => { setDetailsOpen(true); loadDetails?.() }
      const meters = meterList(t)
      const rows = state.meters === null
        ? []
        : meters.filter((meter) => state.meters[meter.key] !== null && typeof state.meters[meter.key] === 'object')
      const summary = state.status === 'error' ? errorSummary(state.error, t) : null
      const showDetails = detailsOpen && (rows.length > 0 || summary !== null)
      const updated = state.fetchedAt === null ? null : formatWhen(state.fetchedAt)
      const origin = sourceLabel(state.credential, t)
      const busy = state.refreshing

      return h('section', { className: 'ogu-section' },
        h('style', { key: 'ogu-styles' }, CSS),
        showDetails
          ? h(DetailsDialog, { t, state, locale: formatWhen.locale?.(), onClose: () => { setDetailsOpen(false) } })
          : null,
        h('h2', { className: 'ogu-title' }, t('nav')),
        h('p', { className: 'ogu-intro' }, t('intro')),
        rows.length > 0 ? h('button', { type: 'button', className: 'ogu-button', 'aria-haspopup': 'dialog', 'aria-expanded': showDetails, onClick: openDetails }, t('openDetails')) : null,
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
          refresh: () => { void store.refreshAll() },
          loadDetails: () => { void store.loadDetails() },
          formatWhen: Object.assign((iso) => formatTime(iso, activeLocale()), { locale: () => activeLocale() }),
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
