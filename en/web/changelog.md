---
outline: deep
---

# Changelog

This page records changes to the VBot Web SDK. Please check back regularly to keep your integration up to date.

## v1.0.12

_Release date: October 10, 2026_

### New Features & Improvements

- **Failed Call Event Sequence**: Ensured `vbot:onCallFailed` is always emitted before `vbot:onCallEnded`, and added `callData` to the event payload.
- **Extended `CallData`**: Added `status`, `endReason`, `endedBy`, `code`, and `errorMessage` fields.
- **Updated End-Call Reason Codes**: Added the `endReason` catalog and `endedBy` classification to call metadata.
- **UI Controls**: Added `widget.showCallUI()` and `widget.dismissCallUI()` methods.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.umd.js"
  defer
></script>
```

:::

## v1.0.11

_Release date: September 28, 2026_

### New Features & Improvements

- **Custom Z-Index & Stacking Layer**:
  - Raised default base `z-index` to `2147483000` (safe browser 32-bit integer limit) so the widget is not covered by host modals, drawers, or headers. Toast notifications and the Floating Indicator use a `+10` offset to always stay on top.
  - Added flexible customization via CSS token `--vbot-z-index`, HTML attribute `z-index="..."`, or `config.zIndex`.
  - Added route-based SPA integration guides (React `createPortal`, Vue `Teleport`) to preserve component lifecycle while avoiding local stacking context traps caused by page CSS.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.11/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script
  src="https://cdn.vbot.vn/vbot-sdk/1.0.11/vbot-sdk.umd.js"
  defer
></script>
```

:::

## v1.0.10

_Release date: September 27, 2026_

### New Features & Improvements

- **Debug Logging Mode**: Added support for toggling SDK debug logs via:
  - The `debug` property inside the `config` object.
  - The HTML attribute: `<vbot-widget debug ...>`.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.10/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script
  src="https://cdn.vbot.vn/vbot-sdk/1.0.10/vbot-sdk.umd.js"
  defer
></script>
```

:::

## v1.0.9

_Release date: September 25, 2026_

### New Features & Improvements

- **Missed Call Notification**: Added missed call detection and notification displaying the caller's phone number (`Missed call from {phoneNumber}`).
- **Updated Incoming Call Event Flow**:
  - When an incoming call is canceled by the caller or times out, the SDK emits a notice via `vbot:onInfo` and transitions to `vbot:onCallEnded` (without emitting `vbot:onCallFailed`).
  - Fixed an issue where the call state incorrectly transitioned to `dialing` on incoming calls.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.9/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script src="https://cdn.vbot.vn/vbot-sdk/1.0.9/vbot-sdk.umd.js" defer></script>
```

:::

## v1.0.8

_Release date: September 23, 2026_

### New Features & Improvements

- **Support for `externalCallId`**: Allows pre-configuring an external CRM call identifier before dialing from the dialpad.
- **Call Interception (`vbot:onDial`)**: Supports calling `event.preventDefault()` on `vbot:onDial` to pause the call immediately, enabling the CRM to create a call history record and obtain a call ID beforehand.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.8/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script src="https://cdn.vbot.vn/vbot-sdk/1.0.8/vbot-sdk.umd.js" defer></script>
```

:::

## v1.0.7

_Release date: September 18, 2026_

### New Features & Improvements

- **Audio I/O Device Management**: Added runtime methods `setAudioInputDevice` and `setAudioOutputDevice` for flexible microphone and speaker/headset switching.
- **Headless Mode Optimization**: Completely hides the overlay popover while keeping background audio and call signaling active.

::: tip Update CDN Script Bundle

```html
<!-- ESM -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.7/vbot-sdk.es.js"
></script>

<!-- UMD -->
<script src="https://cdn.vbot.vn/vbot-sdk/1.0.7/vbot-sdk.umd.js" defer></script>
```

:::
