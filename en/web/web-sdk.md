---
outline: deep
---

# VBot Web SDK

VBot Web SDK provides the `<vbot-widget>` Web Component to embed VBot contact center voice calling directly into your website or CRM system (`1.x` Production).

> To integrate 1-on-1 voice/video calls, Group Calls, or Online Meetings in the browser (Beta on Staging), see [Web SDK Beta](/en/v2-beta/web-sdk/quick-start).

## 1. Embed the SDK

Include the script bundle from the CDN and place the `<vbot-widget>` element on your page:

::: code-group

```html [ESM - Pinned Version]
<!-- Recommended for Production (pinned version, optimal CDN caching) -->
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.es.js"
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [UMD - Pinned Version]
<script
  src="https://cdn.vbot.vn/vbot-sdk/1.0.12/vbot-sdk.umd.js"
  defer
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [ESM - Latest]
<script
  type="module"
  src="https://cdn.vbot.vn/vbot-sdk/vbot-sdk.es.js"
></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

```html [UMD - Latest]
<script src="https://cdn.vbot.vn/vbot-sdk/vbot-sdk.umd.js" defer></script>

<vbot-widget token="YOUR_ACCESS_TOKEN"></vbot-widget>
```

:::

> **Notes:**
> - A pinned version (e.g. `/1.0.12/`) is recommended for Production environments.
> - The UMD bundle automatically registers the `<vbot-widget>` custom element once the script finishes loading.
> - Replace `YOUR_ACCESS_TOKEN` with the Access Token issued by your backend according to [Backend Token Provisioning](/en/web/backend-provisioning) (or the [Create Account & Get SDK Token](/en/open-api/v3/member-sdk#create-account-get-sdk-token-one-step-provisioning) API).

---

## 2. Built-in UI & Headless Mode

By default, `<vbot-widget>` renders a self-contained UI inside **Shadow DOM**, isolated from your website's CSS:

1. **Dialpad:** Enter a phone number, select an outbound hotline, and place a call.
2. **Calling Screen:** Displays call status (`dialing`, `ringing`, `in-call`), call duration, mute microphone, DTMF keypad, and hang up.
3. **Incoming Call Screen:** Displays the caller's number and name, answer/reject buttons, and ringtone playback.
4. **Floating Bubble:** Appears in the corner of the screen when an active call is minimized (supports drag and drop).
5. **Toast Notifications:** Alerts for microphone permissions, connection loss, or system messages.

```javascript
const widget = document.querySelector("vbot-widget");

// Open the dialpad or restore the active call screen
widget.showCallUI();

// Close the overlay UI (minimizes an active call into a floating bubble)
widget.dismissCallUI();
```

| Criteria | Built-in UI (`headless: false`) | Headless Mode (`headless: true`) |
| :--- | :--- | :--- |
| **Interface** | Automatically renders Dialpad, Calling, Incoming, Toast, Floating Bubble | Completely hidden; renders no HTML on the page |
| **Control** | Direct interaction via SDK UI buttons | Build your own UI and call methods (`makeCall`, `answerCall`, `hangupCall`) |
| **Notifications** | SDK automatically displays Toast notifications | Does not display Toasts; SDK dispatches events (`vbot:onInfo`, `vbot:onWarning`, etc.) |
| **Best for** | Rapid integration using the ready-made UI | Building a custom UI matching your website/CRM design |

---

## 3. Widget Configuration

Configure via the `config` attribute (JSON string), direct HTML attributes, or update at runtime using `widget.updateWidgetConfig(...)`:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  config='{"autoShowDialpad": false, "themeMode": "auto"}'
></vbot-widget>
```

### Configuration Options (`VBotWidgetConfig`)

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `autoShowDialpad` | `boolean` | `false` | Automatically open the dialpad after a successful connection. |
| `headless` | `boolean` | `false` | Enable headless mode (maintains background connection and audio only). |
| `themeMode` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Light/dark theme mode (`'auto'` syncs with the `.dark` class on `<html>`). |
| `zIndex` | `number \| string` | `2147483000` | The `z-index` value of the widget. |
| `externalCallId` | `string` | `undefined` | CRM call identifier for the next outbound call. |
| `debug` | `boolean` | `false` | Print detailed SDK logs to the Console with the `[VBot-SDK]` prefix. |
| `enableFloatingBubble` | `boolean` | `true` | Enable/disable the minimized call floating bubble when the call screen is hidden. |
| `overlayPositions` | `object` | _See below_ | Display positions for popup overlays (`dialpad`, `incoming`, `calling`). |
| `overlayMargins` | `object` | _See below_ | Edge offsets (`px`) for each popup overlay. |
| `ringtoneUrl` | `string` | _Built-in_ | Custom ringtone URL for incoming calls. |
| `holdMusicUrl` | `string` | _Built-in_ | Custom ringback/hold music URL for outbound calls. |
| `ringtoneVolume` | `number` | `0.8` | Ringtone volume (`0`–`1`). |
| `holdMusicVolume` | `number` | `0.8` | Hold music volume (`0`–`1`). |

### HTML Attributes, Z-Index & Debug Mode

In addition to the JSON `config` object, you can quickly pass options via HTML attributes or CSS variables:

```html
<vbot-widget
  token="YOUR_ACCESS_TOKEN"
  debug
  z-index="100000"
  external-call-id="CRM_CALL_12345"
  style="--vbot-z-index: 100000;"
></vbot-widget>
```

### Overlay Positions (`overlayPositions`)

Supported values: `center`, `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`.

```json
{
  "overlayPositions": {
    "dialpad": "bottom-right",
    "calling": "bottom-right",
    "incoming": "bottom-right"
  },
  "overlayMargins": {
    "dialpad": { "bottom": 88, "right": 24 },
    "calling": { "bottom": 88, "right": 24 },
    "incoming": { "bottom": 88, "right": 24 }
  }
}
```

---

**Next steps:**
- [API Reference & Error Codes](/en/web/web-sdk-reference) - All methods, Custom Events, `CallData`, and 30 end-call reason codes
- [Headless, Theme & Frameworks](/en/web/web-sdk-frameworks) - Custom UI, CSS Variables, Next.js, React Portal, Vue Teleport & TypeScript
- [Backend Provisioning (Token)](/en/web/backend-provisioning) - Issue SDK Tokens, top up balance, and assign hotlines from your backend
- [Changelog](/en/web/changelog) - Release history of VBot Web SDK
