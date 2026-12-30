![The OpenCode Go usage strip below the composer and the full usage page in Settings](preview.svg)

![The anchored OpenCode Go summary popover in the dark theme](popover.png)

Click **Go usage** below the composer, or **View details** in **Settings › OpenCode Go**, to open a non-modal summary popover anchored above the control (it flips below when there is not enough room and stays inside the viewport). It has no full-screen backdrop: click outside, press `Esc`, click the control again, or use the power button to close it. The refresh button refreshes usage and loaded details; the gear opens OpenCode Console to manage the subscription.

The popover shows **OpenCode Go**, a subscription badge when Console returns plan information, the next renewal date and quoted amount, and the three usage windows (`5 hours`, `This week`, `This month`). Each row shows the remaining share (red below 20%, orange below 50%, green otherwise), a progress bar filled to that remaining share, the used/limit amounts when Console provides them, and the reset countdown. The footer shows when the snapshot was updated alongside refresh and close buttons.

Usage percentages come from the usage API; renewal and per-window amounts/reset dates come from the read-only Console status endpoint only when the popover is opened (using the same key configured in DSH). Console is not a stable public API: fields can be missing or restricted for an account or key. Missing Console windows fall back to usage percentages and reset times without amounts; Console failures are explained in the popover while usage remains available. The plugin no longer requests billing/invoice history. The preview above shows the usage strip and Settings page; the popover opens on click.
