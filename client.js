window.__ModuleLoader__.load({
  id: '@local/opencode-go-usage',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    // DSH's composer stack establishes a containing block and clips overflow,
    // so a fixed child would be positioned relative to that stack, not the
    // viewport. The popover therefore renders as a portal on document.body.
    const portal = typeof ReactDOM.createPortal === 'function' ? ReactDOM.createPortal : (node) => node

    /** Locale namespace owned by this plugin. */
    const NS = 'opencodeGoUsage'
    /** Authenticated Host routes served by the plugin's Host half, below the page's base URL. */
    const USAGE_ROUTE = 'api/opencode-go/usage'
    const DETAILS_ROUTE = 'api/opencode-go/details'
    /** Deadline for one usage request; the Host gives up on its own request after 15 s. */
    const REQUEST_TIMEOUT_MS = 25000
    /** How often visible usage is repolled while a surface is mounted. */
    const REFRESH_MS = 60000
    const CONSOLE_URL = 'https://opencode.ai/console/go'
    /** Meters, in display order, with the payload keys the Host reports. */
    const METERS = [
      { key: 'rolling', name: 'window5h', short: 'short5h' },
      { key: 'weekly', name: 'weekly', short: 'shortWeekly' },
      { key: 'monthly', name: 'monthly', short: 'shortMonthly' },
    ]
    const POPOVER_WINDOWS = [
      { key: 'rolling', name: 'popover5h' },
      { key: 'weekly', name: 'popoverWeekly' },
      { key: 'monthly', name: 'popoverMonthly' },
    ]

    const DICT = {
      en: {
        nav: 'OpenCode Go',
        intro: 'Remaining usage of the OpenCode Go subscription as the console reports it: the rolling 5-hour window, the weekly window, and the monthly allowance.',
        window5h: '5-hour window',
        weekly: 'Weekly window',
        monthly: 'Monthly allowance',
        short5h: '5h',
        shortWeekly: 'Wk',
        shortMonthly: 'Mo',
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
        dockTitle: 'OpenCode Go remaining usage — click for details, or use the refresh icon to update',
        refreshing: 'Refreshing…',
        staleHint: 'Showing the last successful result; this refresh failed.',
        empty: 'No usage meters were reported.',
        openDetails: 'View details',
        popover5h: '5 hours',
        popoverWeekly: 'This week',
        popoverMonthly: 'This month',
        subscriptionBadge: 'Subscription',
        manageSubscription: 'Manage subscription in OpenCode Console',
        loadingSubscription: 'Loading subscription…',
        sourceApiKey: 'Source: Go API Key',
        nextRenewal: 'Next renewal {date}',
        expiresOn: 'Expires {date}',
        renewalNeedsAttention: 'Renewal needs attention',
        remainingPercent: '{percent}% left',
        dockPercent: '{percent}%',
        windowResetsSoon: 'Resetting soon',
        windowResetsMinutes: 'Resets in {count} min',
        windowResetsHours: 'Resets in {count} hr',
        windowResetsHoursMinutes: 'Resets in {hours} hr {minutes} min',
        windowResetsDays: 'Resets in {days} d',
        windowResetsDaysHours: 'Resets in {days} d {hours} hr',
        windowResetsAt: 'Resets {date}',
        updatedJustNow: 'Updated just now',
        updatedMinutesAgo: 'Updated {count} min ago',
        updatedHoursAgo: 'Updated {count} hr ago',
        updatedDate: 'Updated {date}',
        updatingStatus: 'Updating…',
        noDataYet: 'No data yet',
        refreshNow: 'Refresh now',
        closePopover: 'Close',
        updateFailed: 'Update failed',
        detailsDenied: 'Console did not allow this key to read subscription details. Usage percentages remain available.',
        detailsRateLimited: 'Console rate-limited the request. Try again later.',
        detailsInvalid: 'Console returned subscription data in an unexpected format.',
        detailsTimeout: 'The Console request timed out.',
        detailsNetwork: 'The Host could not reach the Console.',
        detailsFailed: 'The Console request failed.',
        consoleOnly: 'Subscription amounts are unavailable for this usage endpoint configuration. Open OpenCode Console for details.',
      },
      zh: {
        nav: 'OpenCode Go',
        intro: '按控制台口径显示 OpenCode Go 订阅的剩余用量：5 小时滚动窗口、每周窗口和每月额度。',
        window5h: '5 小时窗口',
        weekly: '每周窗口',
        monthly: '每月额度',
        short5h: '5h',
        shortWeekly: '周',
        shortMonthly: '月',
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
        dockTitle: 'OpenCode Go 剩余用量 — 点击查看详情，或点击刷新按钮更新',
        refreshing: '刷新中…',
        staleHint: '显示上次成功获取的结果；本次刷新失败。',
        empty: '接口未返回用量数据。',
        openDetails: '查看详情',
        popover5h: '5 小时',
        popoverWeekly: '本周',
        popoverMonthly: '本月',
        subscriptionBadge: '订阅',
        manageSubscription: '在 OpenCode Console 中管理订阅',
        loadingSubscription: '正在获取订阅信息…',
        sourceApiKey: '数据来源：Go API Key',
        nextRenewal: '下次续费 {date}',
        expiresOn: '将于 {date} 到期',
        renewalNeedsAttention: '续费需要处理',
        remainingPercent: '剩余 {percent}%',
        dockPercent: '{percent}%',
        windowResetsSoon: '即将重置',
        windowResetsMinutes: '{count} 分钟后重置',
        windowResetsHours: '{count} 小时后重置',
        windowResetsHoursMinutes: '{hours} 小时 {minutes} 分后重置',
        windowResetsDays: '{days} 天后重置',
        windowResetsDaysHours: '{days} 天 {hours} 小时后重置',
        windowResetsAt: '{date} 重置',
        updatedJustNow: '更新于 刚刚',
        updatedMinutesAgo: '更新于 {count} 分钟前',
        updatedHoursAgo: '更新于 {count} 小时前',
        updatedDate: '更新于 {date}',
        updatingStatus: '正在更新…',
        noDataYet: '尚未获取数据',
        refreshNow: '立即刷新',
        closePopover: '关闭',
        updateFailed: '更新失败',
        detailsDenied: 'Console 未接受当前密钥读取订阅详情，用量百分比仍可使用。',
        detailsRateLimited: 'Console 请求被限流，请稍后重试。',
        detailsInvalid: 'Console 返回的订阅数据格式与预期不符。',
        detailsTimeout: 'Console 请求超时。',
        detailsNetwork: 'Host 无法连接 Console。',
        detailsFailed: 'Console 请求失败。',
        consoleOnly: '当前用量接口配置不支持读取订阅金额，请在 OpenCode Console 中查看。',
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
        border-radius: 6px;
        padding: 2px 5px;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .ogu-trigger:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ogu-trigger:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }

      /* Anchored usage popover (non-modal, opens above the clicked control). */
      .ogu-pop {
        position: fixed;
        z-index: 2147483000;
        box-sizing: border-box;
        width: min(340px, calc(100vw - 24px));
        max-height: calc(100vh - 24px);
        overflow-y: auto;
        padding: 16px 16px 12px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.30), 0 3px 10px rgba(0, 0, 0, 0.16);
        font: inherit;
        font-size: 12px;
        line-height: 1.45;
        outline: none;
        animation: ogu-pop-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
      }
      .ogu-pop *, .ogu-pop *::before, .ogu-pop *::after { box-sizing: border-box; }
      @keyframes ogu-pop-in {
        from { opacity: 0; transform: translateY(8px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .ogu-pop-head { display: flex; align-items: center; gap: 8px; min-height: 22px; }
      .ogu-pop-mark { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; flex: none; color: #4b9bff; }
      .ogu-pop-mark svg { display: block; }
      .ogu-pop-title { margin: 0; font-size: 14px; font-weight: 650; line-height: 1.2; letter-spacing: 0.005em; color: var(--dsw-alias-label-primary); }
      .ogu-pop-badge {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(64, 140, 255, 0.16);
        color: #4b9bff;
        font-size: 9px;
        font-weight: 600;
        line-height: 1.5;
        white-space: nowrap;
      }
      .ogu-pop-head-spacer { flex: 1; min-width: 0; }
      .ogu-pop-iconbtn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        flex: none;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      .ogu-pop-iconbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
      .ogu-pop-iconbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      .ogu-pop-iconbtn[disabled] { opacity: 0.45; cursor: default; }
      .ogu-pop-iconbtn svg { display: block; }
      .ogu-pop-plan {
        display: flex;
        align-items: center;
        gap: 4px;
        margin: 6px 0 0;
        font-size: 11px;
        line-height: 1.45;
        color: var(--dsw-alias-label-secondary);
        font-variant-numeric: tabular-nums;
      }
      .ogu-pop-plan > svg { flex: none; }
      .ogu-pop-plan-text { min-width: 0; overflow-wrap: anywhere; }
      .ogu-pop-plan-warn { color: var(--dsw-alias-state-warn-primary); }
      .ogu-pop-windows { display: flex; flex-direction: column; gap: 14px; margin-top: 12px; }
      .ogu-pop-window { display: flex; flex-direction: column; gap: 5px; }
      .ogu-pop-window-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
      .ogu-pop-window-name { font-size: 12px; font-weight: 500; line-height: 1.4; color: var(--dsw-alias-label-primary); }
      .ogu-pop-remain { font-size: 13px; font-weight: 600; line-height: 1.3; letter-spacing: 0.01em; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .ogu-pop-track {
        display: block;
        position: relative;
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: var(--dsw-alias-border-l1);
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
        overflow: hidden;
      }
      .ogu-pop-fill { display: block; height: 100%; border-radius: 999px; background: currentColor; }
      .ogu-tone-ok { color: var(--dsw-alias-state-success-primary); }
      .ogu-tone-warn { color: var(--dsw-alias-state-warn-primary); }
      .ogu-tone-danger { color: var(--dsw-alias-state-error-primary); }
      .ogu-pop-detail { margin: 0; font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
      .ogu-pop-msg { display: flex; align-items: center; gap: 7px; margin: 12px 0 0; min-height: 18px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
      .ogu-pop-msg-error { color: var(--dsw-alias-state-error-primary); }
      .ogu-spinner {
        display: inline-block;
        width: 11px;
        height: 11px;
        flex: none;
        border: 1.5px solid var(--dsw-alias-border-l2);
        border-top-color: var(--dsw-alias-brand-primary);
        border-radius: 50%;
        animation: ogu-spin 800ms linear infinite;
      }
      @keyframes ogu-spin { to { transform: rotate(360deg); } }
      .ogu-pop-error {
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin-top: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        background: rgba(239, 68, 68, 0.1);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
      }
      .ogu-pop-error-title { margin: 0; font-size: 10.5px; font-weight: 600; line-height: 1.4; color: var(--dsw-alias-state-error-primary); }
      .ogu-pop-error-text { margin: 0; font-size: 10px; line-height: 1.45; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .ogu-pop-sep { height: 1px; margin: 12px 0 0; border: 0; background: var(--dsw-alias-border-l1); }
      .ogu-pop-foot { display: flex; align-items: center; gap: 8px; padding-top: 9px; font-size: 10.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary); }
      .ogu-pop-foot-text { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
      .ogu-pop-foot-actions { display: inline-flex; align-items: center; gap: 6px; flex: none; }
      .ogu-pop-foot .ogu-pop-iconbtn { width: 24px; height: 24px; }
      @media (prefers-reduced-motion: reduce) {
        .ogu-pop { animation: none; }
        .ogu-spinner { animation: none; }
      }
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

      // Subscription details are requested only on demand; usage polling never waits for them.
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
                detailsError: { code: 'transport', message: 'Malformed details response.', details: {} },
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

    /** Remaining share from the usage API's used percentage, clamped to 0...100. */
    function remainingFromUsed(percentUsed) {
      const used = Number(percentUsed)
      if (!Number.isFinite(used)) return null
      return Math.max(0, Math.min(100, 100 - used))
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
    function formatMonthDay(iso, locale) {
      if (typeof iso !== 'string' || iso === '') return null
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return null
      try {
        return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date)
      } catch {
        return `${date.getMonth() + 1}/${date.getDate()}`
      }
    }

    function formatResetMoment(iso, locale) {
      if (typeof iso !== 'string' || iso === '') return null
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return null
      try {
        return new Intl.DateTimeFormat(locale, {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
        }).format(date)
      } catch {
        return date.toISOString().slice(5, 16).replace('T', ' ')
      }
    }

    function formatUsd(amount, currency, locale) {
      if (!Number.isFinite(amount)) return null
      const code = typeof currency === 'string' && /^[a-z]{3}$/iu.test(currency) ? currency.toUpperCase() : 'USD'
      if (code === 'USD') return `$${amount.toFixed(2)}`
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(amount)
      } catch {
        return `${amount.toFixed(2)} ${code}`
      }
    }

    function resetCountdown(iso, t, locale, now) {
      if (typeof iso !== 'string' || iso === '') return null
      const target = Date.parse(iso)
      if (!Number.isFinite(target)) return null
      const remaining = target - now
      if (remaining <= 0) return t('windowResetsSoon')
      if (remaining >= 36 * 3600 * 1000) {
        const date = formatResetMoment(iso, locale)
        return date === null ? null : t('windowResetsAt', { date })
      }
      if (remaining >= 24 * 3600 * 1000) {
        const totalHours = Math.max(1, Math.floor(remaining / 3600000))
        const days = Math.floor(totalHours / 24)
        const hours = totalHours % 24
        return hours > 0
          ? t('windowResetsDaysHours', { days, hours })
          : t('windowResetsDays', { days })
      }
      const totalMinutes = Math.max(1, Math.floor(remaining / 60000))
      const hours = Math.floor(totalMinutes / 60)
      const minutes = totalMinutes % 60
      if (hours > 0) {
        return minutes > 0
          ? t('windowResetsHoursMinutes', { hours, minutes })
          : t('windowResetsHours', { count: hours })
      }
      return t('windowResetsMinutes', { count: totalMinutes })
    }

    function updatedLabel(iso, t, locale, now) {
      if (typeof iso !== 'string' || iso === '') return t('noDataYet')
      const at = Date.parse(iso)
      if (!Number.isFinite(at)) return t('noDataYet')
      const seconds = Math.max(0, (now - at) / 1000)
      if (seconds < 60) return t('updatedJustNow')
      if (seconds < 3600) return t('updatedMinutesAgo', { count: Math.max(1, Math.floor(seconds / 60)) })
      if (seconds < 86400) return t('updatedHoursAgo', { count: Math.floor(seconds / 3600) })
      const date = formatMonthDay(iso, locale)
      return date === null ? t('noDataYet') : t('updatedDate', { date })
    }

    function toneForRemaining(remaining) {
      if (remaining < 20) return 'danger'
      if (remaining < 50) return 'warn'
      return 'ok'
    }

    function detailsErrorMessage(error, t) {
      switch (error?.code) {
        case 'no-key': return t('errorNoKey')
        case 'unauthorized':
        case 'forbidden': return t('detailsDenied')
        case 'unsupported': return t('consoleOnly')
        case 'rate-limited': return t('detailsRateLimited')
        case 'bad-response': return t('detailsInvalid')
        case 'timeout': return t('detailsTimeout')
        case 'network': return t('detailsNetwork')
        default: return t('detailsFailed')
      }
    }

    function popoverWindows(state, t) {
      const detailed = new Map()
      if (state.details !== null && Array.isArray(state.details.windows)) {
        for (const window of state.details.windows) {
          if (window !== null && typeof window === 'object' && typeof window.key === 'string') {
            detailed.set(window.key, window)
          }
        }
      }
      const windows = []
      for (const definition of POPOVER_WINDOWS) {
        const fromConsole = detailed.get(definition.key)
        if (fromConsole !== undefined && Number.isFinite(fromConsole.percentUsed)
          && typeof fromConsole.resetsAt === 'string' && Number.isFinite(Date.parse(fromConsole.resetsAt))) {
          windows.push({
            key: definition.key,
            name: t(definition.name),
            percentUsed: fromConsole.percentUsed,
            resetsAt: fromConsole.resetsAt,
            used: Number.isFinite(fromConsole.used) ? fromConsole.used : null,
            limit: Number.isFinite(fromConsole.limit) ? fromConsole.limit : null,
          })
          continue
        }
        const meter = state.meters !== null && state.meters !== undefined ? state.meters[definition.key] : null
        const percent = meter !== null && typeof meter === 'object' ? Number(meter.percent) : NaN
        const resetsAt = meter !== null && typeof meter === 'object' && typeof meter.resetsAt === 'string'
          ? meter.resetsAt : null
        if (Number.isFinite(percent) && resetsAt !== null && Number.isFinite(Date.parse(resetsAt))) {
          windows.push({
            key: definition.key,
            name: t(definition.name),
            percentUsed: percent,
            resetsAt,
            used: null,
            limit: null,
          })
        }
      }
      return windows
    }

    function popoverPlanLine(state, t, locale) {
      const renewal = state.details?.renewal ?? null
      if (renewal !== null) {
        if (renewal.renewalStopped) {
          const date = renewal.accessEndsAt ? formatMonthDay(renewal.accessEndsAt, locale) : null
          if (date !== null) return { text: t('expiresOn', { date }), warn: false }
        }
        if (renewal.blocked) return { text: t('renewalNeedsAttention'), warn: true }
        if (renewal.termAt) {
          const date = formatMonthDay(renewal.termAt, locale)
          if (date !== null) {
            let text = t('nextRenewal', { date })
            if (renewal.nextAmount !== null) {
              const amount = formatUsd(renewal.nextAmount.amount, renewal.nextAmount.currency, locale)
              if (amount !== null) text += ` · ${amount}`
            }
            return { text, warn: false }
          }
        }
      }
      if (state.details === null && state.detailsStatus === 'loading') {
        return { text: t('loadingSubscription'), warn: false }
      }
      return { text: t('sourceApiKey'), warn: false }
    }

    function PieIcon() {
      return h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M9.1 2.2a7.9 7.9 0 1 0 8.7 8.7H9.1V2.2Z', fill: 'currentColor' }),
        h('path', { d: 'M11.2 0.6a9.2 9.2 0 0 1 8.2 8.2h-8.2V0.6Z', fill: 'currentColor', opacity: 0.55 }))
    }

    function CalendarIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 11, height: 11, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('rect', { x: 2, y: 3.2, width: 12, height: 10.4, rx: 1.6 }),
      h('path', { d: 'M5 1.7v3M11 1.7v3M2 6.5h12' }))
    }

    function GearIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' }),
      h('circle', { cx: 12, cy: 12, r: 3 }))
    }

    function PowerIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M12 2v10' }),
      h('path', { d: 'M18.4 6.6a9 9 0 1 1-12.8 0' }))
    }

    /**
     * Non-modal popover anchored above the control that opened it. It closes on
     * outside pointer down, Escape, or its power button; the header gear opens
     * OpenCode Console for managing the subscription.
     */
    function UsagePopover({ t, state, anchor, locale, onClose, refresh }) {
      const popoverRef = React.useRef(null)
      const [position, setPosition] = React.useState(null)
      const titleId = 'ogu-pop-title-' + React.useId().replace(/[^a-zA-Z0-9_-]/gu, '')
      const now = Date.now()
      const windows = popoverWindows(state, t)
      const renewal = state.details?.renewal ?? null
      const plan = popoverPlanLine(state, t, locale)
      const error = state.detailsError
      const busy = state.refreshing || state.detailsRefreshing
        || state.detailsStatus === 'loading' || state.status === 'loading'
      const updatedIso = state.details?.fetchedAt ?? state.fetchedAt

      React.useLayoutEffect(() => {
        const popover = popoverRef.current
        if (popover === null || anchor === null || typeof anchor.getBoundingClientRect !== 'function') return undefined
        const update = () => {
          const rect = anchor.getBoundingClientRect()
          const width = popover.offsetWidth || 340
          // When the popover is already height-constrained, offsetHeight is the
          // clamped box, not the natural card height. scrollHeight keeps the full
          // content height; add the border box delta so a second measurement
          // (new details, resize, refresh) cannot mistake the clamp for fit.
          const borders = Math.max(0, popover.offsetHeight - popover.clientHeight)
          const measured = popover.scrollHeight + borders
          const height = measured > 0 ? measured : (popover.offsetHeight || 280)
          const viewWidth = globalThis.innerWidth || 1280
          const viewHeight = globalThis.innerHeight || 800
          const margin = 12
          const gap = 10
          let left = Math.round(rect.left + rect.width / 2 - width / 2)
          left = Math.min(Math.max(margin, left), Math.max(margin, viewWidth - width - margin))
          let top = Math.round(rect.top - height - gap)
          let placement = 'above'
          let maxHeight = viewHeight - margin * 2
          if (top < margin) {
            const below = Math.round(rect.bottom + gap)
            if (below + height <= viewHeight - margin) {
              top = Math.max(margin, below)
              placement = 'below'
            } else {
              // Neither side fits the full card: use the roomier side and let it
              // scroll inside its own max-height instead of leaving the viewport.
              const aboveSpace = Math.max(0, Math.floor(rect.top - gap - margin))
              const belowSpace = Math.max(0, Math.floor(viewHeight - rect.bottom - gap - margin))
              if (aboveSpace >= belowSpace) {
                maxHeight = Math.max(120, aboveSpace)
                top = margin
                placement = 'above'
              } else {
                maxHeight = Math.max(120, belowSpace)
                top = Math.max(margin, viewHeight - margin - maxHeight)
                placement = 'below'
              }
            }
          }
          const originX = Math.min(Math.max(0, rect.left + rect.width / 2 - left), width)
          const next = {
            left, top, maxHeight,
            transformOrigin: `${Math.round(originX)}px ${placement === 'above' ? 'bottom' : 'top'}`,
          }
          setPosition(previous => previous !== null && previous.left === next.left
            && previous.top === next.top && previous.maxHeight === next.maxHeight
            && previous.transformOrigin === next.transformOrigin ? previous : next)
        }
        update()
        globalThis.addEventListener('resize', update)
        globalThis.addEventListener('scroll', update, true)
        const observer = typeof globalThis.ResizeObserver === 'function'
          ? new globalThis.ResizeObserver(update) : null
        if (observer !== null) observer.observe(popover)
        return () => {
          globalThis.removeEventListener('resize', update)
          globalThis.removeEventListener('scroll', update, true)
          if (observer !== null) observer.disconnect()
        }
      }, [anchor, locale, state.details, state.detailsError, state.detailsStatus, state.detailsRefreshing, state.refreshing, state.status, t])

      // Move keyboard focus into the card once its measured, visible position
      // has committed. A hidden element cannot take focus during the first paint.
      const focusedRef = React.useRef(false)
      const forceTick = React.useReducer((count) => count + 1, 0)[1]
      React.useEffect(() => {
        const timer = globalThis.setInterval(() => {
          // Refresh relative labels and the reset countdown while the card stays open.
          if (popoverRef.current !== null) forceTick()
        }, 30000)
        return () => { globalThis.clearInterval(timer) }
      }, [])
      React.useLayoutEffect(() => {
        if (position === null || focusedRef.current) return
        const popover = popoverRef.current
        if (popover === null) return
        focusedRef.current = true
        popover.focus({ preventScroll: true })
      }, [position])

      React.useEffect(() => {
        const onPointerDown = (event) => {
          const target = event.target
          const popover = popoverRef.current
          if (popover !== null && target !== null && target !== undefined
            && typeof popover.contains === 'function' && popover.contains(target)) return
          // Only the control that owns this popover is exempt: its own click
          // toggles the card. Pointer down on any other anchor closes this card
          // first, so two popovers cannot be left open at once.
          if (anchor !== null && target !== null && target !== undefined
            && typeof anchor.contains === 'function' && anchor.contains(target)) return
          onClose()
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          const previous = anchor
          if (previous !== null && typeof previous.focus === 'function') previous.focus()
          onClose()
        }
        globalThis.document.addEventListener('pointerdown', onPointerDown, true)
        globalThis.document.addEventListener('keydown', onKeyDown, true)
        return () => {
          globalThis.document.removeEventListener('pointerdown', onPointerDown, true)
          globalThis.document.removeEventListener('keydown', onKeyDown, true)
        }
      }, [anchor, onClose])

      const closeWithFocus = () => {
        const previous = anchor
        onClose()
        if (previous !== null && typeof previous.focus === 'function') previous.focus()
      }

      const style = position === null
        ? { left: 0, top: 0, visibility: 'hidden' }
        : { left: `${position.left}px`, top: `${position.top}px`, maxHeight: `${position.maxHeight}px`, transformOrigin: position.transformOrigin, visibility: 'visible' }

      const panel = h('div', {
        ref: popoverRef,
        className: 'ogu-pop',
        role: 'dialog',
        'aria-labelledby': titleId,
        'data-ogu-popover': 'true',
        tabIndex: -1,
        style,
      },
      h('div', { className: 'ogu-pop-head' },
        h('span', { className: 'ogu-pop-mark' }, h(PieIcon)),
        h('h2', { id: titleId, className: 'ogu-pop-title' }, 'OpenCode Go'),
        renewal === null ? null : h('span', { className: 'ogu-pop-badge' }, t('subscriptionBadge')),
        h('span', { className: 'ogu-pop-head-spacer' }),
        h('a', {
          className: 'ogu-pop-iconbtn', href: CONSOLE_URL, target: '_blank', rel: 'noreferrer noopener',
          title: t('manageSubscription'), 'aria-label': t('manageSubscription'),
        }, h(GearIcon))),
      h('p', { className: plan.warn ? 'ogu-pop-plan ogu-pop-plan-warn' : 'ogu-pop-plan' },
        h(CalendarIcon),
        h('span', { className: 'ogu-pop-plan-text' }, plan.text)),
      windows.length === 0
        ? (busy || error !== null ? null : h('p', { className: 'ogu-pop-msg' }, t('empty')))
        : h('div', { className: 'ogu-pop-windows' }, ...windows.map((window) => {
          const remaining = remainingFromUsed(window.percentUsed) ?? 0
          const shownRemaining = Math.round(remaining)
          const tone = toneForRemaining(remaining)
          const reset = resetCountdown(window.resetsAt, t, locale, now)
          const amounts = window.used !== null && window.limit !== null
            ? `${formatUsd(window.used, null, locale)} / ${formatUsd(window.limit, null, locale)}`
            : null
          const detail = [amounts, reset].filter(part => part !== null && part !== '').join(' · ')
          return h('div', { className: 'ogu-pop-window', key: window.key },
            h('div', { className: 'ogu-pop-window-head' },
              h('span', { className: 'ogu-pop-window-name' }, window.name),
              h('span', { className: `ogu-pop-remain ogu-tone-${tone}` }, t('remainingPercent', { percent: shownRemaining }))),
            h('div', {
              className: 'ogu-pop-track', role: 'progressbar', 'aria-label': window.name,
              'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': shownRemaining,
              'aria-valuetext': t('remainingPercent', { percent: shownRemaining }),
            }, h('span', { className: `ogu-pop-fill ogu-tone-${tone}`, style: { width: `${remaining}%` } })),
            detail === '' ? null : h('p', { className: 'ogu-pop-detail' }, detail))
        })),
      error === null ? null : h('div', { className: 'ogu-pop-error', role: 'alert' },
        h('p', { className: 'ogu-pop-error-title' }, t('updateFailed')),
        h('p', { className: 'ogu-pop-error-text' }, detailsErrorMessage(error, t))),
      h('hr', { className: 'ogu-pop-sep' }),
      h('div', { className: 'ogu-pop-foot' },
        h('span', { className: 'ogu-pop-foot-text' },
          busy ? h('span', { className: 'ogu-spinner', 'aria-hidden': true }) : null,
          busy ? t('updatingStatus') : error !== null ? t('updateFailed') : updatedLabel(updatedIso, t, locale, now)),
        h('span', { className: 'ogu-pop-foot-actions' },
          h('button', {
            type: 'button', className: 'ogu-pop-iconbtn', title: t('refreshNow'), 'aria-label': t('refreshNow'),
            disabled: busy, onClick: () => { refresh() },
          }, h(RefreshIcon)),
          h('button', {
            type: 'button', className: 'ogu-pop-iconbtn', title: t('closePopover'), 'aria-label': t('closePopover'),
            onClick: closeWithFocus,
          }, h(PowerIcon)))))
      return portal(panel, globalThis.document.body)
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
      const [detailsAnchor, setDetailsAnchor] = React.useState(null)
      const toggleDetails = (event) => {
        const anchor = event.currentTarget
        if (detailsAnchor === anchor) {
          setDetailsAnchor(null)
          return
        }
        setDetailsAnchor(anchor)
        loadDetails?.()
      }
      const showDetails = detailsAnchor !== null
      const disclosure = showDetails
        ? h(UsagePopover, {
          t, state, anchor: detailsAnchor, locale: formatWhen.locale?.(),
          onClose: () => { setDetailsAnchor(null) }, refresh,
        })
        : null

      const tooltip = available
        ? [t('dockTitle'), ...rows.map((meter) => {
          const data = state.meters[meter.key]
          const reset = resetText(data, t)
          const remaining = t('remainingPercent', { percent: Math.round(remainingFromUsed(data.percent) ?? 0) })
          return reset === null ? `${meter.name} ${remaining}` : `${meter.name} ${remaining} · ${reset}`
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
        h('button', {
          type: 'button', className: 'ogu-brand ogu-trigger', title: t('openDetails'), 'data-ogu-popover-anchor': 'true',
          'aria-haspopup': 'dialog', 'aria-expanded': showDetails, onClick: toggleDetails,
        }, t('dockLabel')),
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
        button,
        disclosure)
      }

      return h('div', {
        className: 'ogu-dock',
        role: 'group',
        'aria-label': t('nav'),
        title: tooltip,
      },
      h('style', { key: 'ogu-styles' }, CSS),
      h('button', {
        type: 'button', className: 'ogu-trigger', title: t('openDetails'), 'data-ogu-popover-anchor': 'true',
        'aria-haspopup': 'dialog', 'aria-expanded': showDetails, onClick: toggleDetails,
      },
      h('span', { className: 'ogu-brand' }, t('dockLabel')),
      ...rows.map((meter) => {
        const data = state.meters[meter.key]
        const remaining = remainingFromUsed(data.percent) ?? 0
        const shownRemaining = Math.round(remaining)
        const tone = toneForRemaining(remaining)
        const reset = resetText(data, t)
        const percentText = t('remainingPercent', { percent: shownRemaining })
        const dockPercentText = t('dockPercent', { percent: shownRemaining })
        const label = data.status === 'rate-limited'
          ? `${meter.name} ${percentText} ${t('limited')}`
          : `${meter.name} ${percentText}`
        const percentClass = 'ogu-pct ogu-tone-' + tone + (tone === 'danger' ? ' ogu-pct-danger' : '')
        return h('span', {
          className: 'ogu-chip',
          key: meter.key,
          role: 'group',
          'aria-label': reset === null ? label : `${label} · ${reset}`,
          title: reset === null ? label : `${label}\n${reset}`,
        },
        h('span', null, meter.short),
        h('span', { className: 'ogu-track' },
          h('span', { className: fillClass(tone), style: { width: `${remaining}%` } })),
        h('span', { className: percentClass }, dockPercentText),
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
      const [detailsAnchor, setDetailsAnchor] = React.useState(null)
      const meters = meterList(t)
      const rows = state.meters === null
        ? []
        : meters.filter((meter) => state.meters[meter.key] !== null && typeof state.meters[meter.key] === 'object')
      const summary = state.status === 'error' ? errorSummary(state.error, t) : null
      const showDetails = detailsAnchor !== null
      const toggleDetails = (event) => {
        const anchor = event.currentTarget
        if (detailsAnchor === anchor) {
          setDetailsAnchor(null)
          return
        }
        setDetailsAnchor(anchor)
        loadDetails?.()
      }
      const updated = state.fetchedAt === null ? null : formatWhen(state.fetchedAt)
      const origin = sourceLabel(state.credential, t)
      const busy = state.refreshing

      return h('section', { className: 'ogu-section' },
        h('style', { key: 'ogu-styles' }, CSS),
        showDetails
          ? h(UsagePopover, {
            t, state, anchor: detailsAnchor, locale: formatWhen.locale?.(),
            onClose: () => { setDetailsAnchor(null) }, refresh,
          })
          : null,
        h('h2', { className: 'ogu-title' }, t('nav')),
        h('p', { className: 'ogu-intro' }, t('intro')),
        rows.length > 0 ? h('button', {
          type: 'button', className: 'ogu-button', 'data-ogu-popover-anchor': 'true',
          'aria-haspopup': 'dialog', 'aria-expanded': showDetails, onClick: toggleDetails,
        }, t('openDetails')) : null,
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
            const remaining = remainingFromUsed(data.percent) ?? 0
            const shownRemaining = Math.round(remaining)
            const tone = toneForRemaining(remaining)
            const reset = resetText(data, t)
            const percentText = t('remainingPercent', { percent: shownRemaining })
            const valueClass = 'ogu-meter-value ogu-tone-' + tone + (tone === 'danger' ? ' ogu-meter-value-danger' : '')
            return h('div', { className: 'ogu-meter', key: meter.key },
              h('div', { className: 'ogu-meter-head' },
                h('span', { className: 'ogu-meter-name' }, meter.name),
                h('span', { className: valueClass }, percentText)),
              h('div', {
                className: 'ogu-bar',
                role: 'progressbar',
                'aria-label': meter.name,
                'aria-valuemin': 0,
                'aria-valuemax': 100,
                'aria-valuenow': shownRemaining,
                'aria-valuetext': percentText,
              }, h('div', { className: fillClass(tone), style: { width: `${remaining}%` } })),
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
