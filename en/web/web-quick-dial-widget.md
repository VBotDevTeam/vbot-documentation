---
outline: deep
---

# VBot Quick Dial Widget

**A Web Component to embed the VBot contact center into any website**

**VBot Quick Dial Widget** is a standalone Web Component for quickly integrating voice calling via the VBot contact center into any website.

Two modes are supported:

- **Popover (default):** Displays a floating call button and a complete calling interface.
- **Headless:** Uses only the SDK and events, allowing you to design a completely custom UI.

Built-in security layers include Cloudflare Turnstile, Origin Validation, and bidirectional encryption to protect against bots, spam, and unauthorized access.

## 1. Key Features

- Embed quickly with a single `<vbot-quick-dial-widget>` tag.
- Automatically renders a floating call button, dialer popover, and calling screen UI.
- Supports **Headless Mode** to build a custom UI while keeping all APIs and events.
- Multi-layer verification: Turnstile → Bidirectional encryption → Temporary connection account.
- Flexible **theme token** system for easy visual customization.
- UMD/ES bundle compatible with any platform: plain HTML, React, Vue, Angular, WordPress…

## 2. Cloudflare Turnstile Setup

### 2.1. Open Cloudflare Dashboard

- **Step 1:** Go to [https://dash.cloudflare.com/](https://dash.cloudflare.com/) and select Turnstile
- **Step 2:** Click **Add widget**

![Cloudflare Dashboard](/WebQuickDialWidget/Picture1.png)

### 2.2. Add Hostname

- **Step 1:** Enter a name for your widget
- **Step 2:** Click **Add Hostnames**
- **Step 3:** Enter your list of hostnames

  **Notes:**
  - Only hostnames in this list can be verified by Turnstile.
  - When coding and debugging locally (e.g., `localhost:5143`), use `127.0.0.1` instead (e.g., `127.0.0.1:5143`) and make sure to add `127.0.0.1` to this Hostnames list.

- **Step 4:** Click **Add** to save

![Add Hostname](/WebQuickDialWidget/Picture2.png)

### 2.3. Copy Site Key and Secret Key

Copy both the **Site Key** and **Secret Key**.

These two keys will be used to configure the widget in the **VBot Console** website.

![Copy Site Key and Secret Key](/WebQuickDialWidget/Picture3.png)

## 3. Integrating the Widget into Your Website

Include the script bundle from the CDN:

```html
<script src="https://cdn.vbot.vn/quick-dial/quick-dial.es.js" defer></script>
```

We recommend using `defer` or placing the script at the end of the page so the widget registers the custom element after loading.

## 4. Using Popover Mode (Default)

### 4.1. Configuration

```html
<vbot-quick-dial-widget
  client-id="YOUR_CLIENT_ID"
  style="position: fixed; bottom: 24px; right: 24px; z-index: 50;"
></vbot-quick-dial-widget>
```

Attribute description:

- **client-id:** Unique tenant identifier issued per customer.

The widget automatically handles the entire verification flow, contact center connection, and call execution.

### 4.2. Positioning

You can customize placement using `position: fixed`, offsets, and `z-index` (as shown above). Common positions:

- Bottom right: `style="position: fixed; bottom: 24px; right: 24px; z-index: 50;"`
- Bottom left: `style="position: fixed; bottom: 24px; left: 24px; z-index: 50;"`
- Top right: `style="position: fixed; top: 24px; right: 24px; z-index: 50;"`
- Top left: `style="position: fixed; top: 24px; left: 24px; z-index: 50;"`

### 4.3. Theme

Override theme tokens on the widget tag or `:root`:

```css
vbot-quick-dial-widget {
  --vb-wg-color-primary: #2563eb;
  --vb-wg-color-primary-foreground: #f8fafc;
  --vb-wg-color-card: #ffffff;
  --vb-wg-color-border: #dbeafe;
  --vb-wg-color-muted: #64748b;
  --vb-wg-color-destructive: #dc2626;
  --vb-wg-font-sans:
    "Space Grotesk", "Inter", "Segoe UI", system-ui, sans-serif;
  --vb-wg-radius-lg: 1.25rem;
}
```

Dark mode is applied automatically when the host page has the `.dark` class or uses the `system` theme.

### 4.4. Customizing Display Text

Configure display text via the widget's `config` property:

```javascript
const widget = document.querySelector('vbot-quick-dial-widget');

widget.config = {
  texts: {
    triggerBadge: 'VBot',
    triggerHeadline: 'Free consultation',
    prepareTitle: 'VBot - AI Contact Center',
    startCallCta: 'Start call',
    // ...
  }
};
```

You can also quickly customize the call trigger button text directly via HTML attributes:

```html
<vbot-quick-dial-widget
  client-id="YOUR_CLIENT_ID"
  trigger-badge="Hotline"
  trigger-headline="Call now"
></vbot-quick-dial-widget>
```

Supported text fields:

- `triggerBadge`: VBot
- `triggerHeadline`: Free consultation
- `prepareSectionLabel`: VBot
- `prepareTitle`: VBot - AI Contact Center
- `prepareDescription`: Please enter your phone number to experience our service.
- `phoneFieldLabel`: Phone number
- `phonePlaceholder`: _(empty)_
- `inputLoadingPlaceholder`: Verifying...
- `startCallCta`: Start call
- `verificationRequiredMessage`: You need to complete verification before placing a call.
- `verificationFailedMessage`: Verification failed. Please try again.
- `verificationExpiredMessage`: Verification session expired, please verify again.
- `sessionInitMessage`: Initializing secure session...
- `sessionReadyMessage`: Session is ready, please verify to call.
- `sessionErrorMessage`: Could not initialize session. Please try again.
- `sessionExpiredMessage`: Session has expired. Please reopen to start a new one.
- `callingSectionLabel`: Free call
- `callingTitle`: VBot - Free call
- `endCallCta`: End call
- `validationEmptyPhone`: Please enter a phone number!
- `validationInvalidPhone`: Invalid phone number. Please check and try again.
- `statuses`:
  - `fetchingCredentials`: Fetching credentials...
  - `initializingSession`: Initializing...
  - `connectingGateway`: Connecting...
  - `connectedRegistering`: Connected
  - `registering`: Registering...
  - `disconnected`: Disconnected!
  - `dialing`: Dialing...
  - `registrationFailed`: Connection failed!
  - `ringing`: Ringing...
  - `callConnected`: Call connected
  - `callEnded`: Call ended.
  - `systemError`: System error!
  - `callFailed`: Call failed: {reason}
  - `unknownReason`: Unknown reason

## 5. Headless Mode (Custom UI)

Standard flow: `init()` → receive `turnstileSiteKey` (TTL ~5 minutes, invalidated after 1 `connect`) → render Turnstile → obtain token → `connect(phone, token)`.

### 5.1. Initialize Headless Widget

```html
<vbot-quick-dial-widget
  headless
  client-id="YOUR_CLIENT_ID"
></vbot-quick-dial-widget>
<div id="my-turnstile"></div>
<input id="phone" type="tel" />
<button id="call" disabled>Call</button>
<button id="end" hidden>End</button>
<p id="status">Initializing...</p>
```

Attribute description:

- **client-id:** Unique tenant identifier issued per customer.
- **headless:** boolean - Hides the default UI.

### 5.2. Script

```html
<script
  src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
  async
  defer
></script>
<script type="module">
  customElements.whenDefined("vbot-quick-dial-widget").then(async () => {
    const widget = document.querySelector("vbot-quick-dial-widget");
    const callBtn = document.querySelector("#call");
    const endBtn = document.querySelector("#end");
    const phoneInput = document.querySelector("#phone");
    const status = document.querySelector("#status");
    const container = document.querySelector("#my-turnstile");
    let token = "";

    const renderTurnstile = async () => {
      const { turnstileSiteKey, expiresAt } = await widget.init();
      status.textContent = `Session ready (expires: ${new Date(
        expiresAt,
      ).toLocaleTimeString()})`;
      container.innerHTML = "";
      window.turnstile.render(container, {
        sitekey: turnstileSiteKey,
        callback: (t) => {
          token = t;
          callBtn.disabled = false;
        },
        "expired-callback": () => {
          token = "";
          callBtn.disabled = true;
          status.textContent = "Token expired, please verify again.";
        },
      });
    };

    window.turnstile
      ? renderTurnstile()
      : window.addEventListener("load", renderTurnstile);

    callBtn.onclick = async () => {
      if (!token) return;
      try {
        await widget.connect(phoneInput.value, token);
        callBtn.hidden = true;
        endBtn.hidden = false;
      } catch (e) {
        status.textContent = `Error: ${e?.message || "Unknown"}`;
        token = "";
        callBtn.disabled = true;
        renderTurnstile();
      }
    };
    endBtn.onclick = () => widget.endCall();

    widget.addEventListener(
      "vbot:onCallProgress",
      () => (status.textContent = "Ringing..."),
    );
    widget.addEventListener(
      "vbot:onCallAccepted",
      () => (status.textContent = "Connected."),
    );
    widget.addEventListener("vbot:onCallEnded", () => {
      status.textContent = "Call ended.";
      callBtn.hidden = false;
      endBtn.hidden = true;
      token = "";
      renderTurnstile();
    });
    widget.addEventListener("vbot:onCallFailed", (e) => {
      status.textContent = `Call failed: ${
        (e.detail?.cause?.message ||
          e.detail?.cause?.code ||
          e.detail?.cause) ??
        "Unknown"
      }`;
      callBtn.hidden = false;
      endBtn.hidden = true;
      token = "";
      renderTurnstile();
    });
    widget.addEventListener("vbot:onSessionExpired", () => {
      status.textContent = "Session expired, please verify again.";
      token = "";
      renderTurnstile();
    });
  });
</script>
```

## 6. Public Methods

| Method                           | Parameters         | Notes                                                                                                    |
| -------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------- |
| `init()`                         | -                  | Headless: initializes session, returns `{ turnstileSiteKey, expiresAt }`. TTL ~5 min, consumed on `connect`. |
| `connect(phone, turnstileToken)` | `string`, `string` | Headless: places the call; requires a valid Turnstile token.                                             |
| `endCall()`                      | -                  | Ends the current call.                                                                                   |
| `show()` / `hide()` / `toggle()` | -                  | Controls the popover (no-op when `headless` is enabled).                                                 |
| `sendDtmf(tone)`                 | `string`           | Sends a DTMF tone while a call is connected.                                                             |

## 7. Listening to Events

### 7.1. Event List

| Event Name                                                               | event.detail                                                | Triggered When                                       |
| ------------------------------------------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------- |
| `vbot:onConnecting` / `onConnected` / `onDisconnected`                   | -                                                           | Connection state changes.                            |
| `vbot:onUserConnected` / `onUserDisconnected` / `onUserConnectionFailed` | `{ error?: any }`                                           | Registration succeeds or fails.                      |
| `vbot:onCallProgress` / `onCallAccepted` / `onCallEnded`                 | -                                                           | Ringing / answered / ended.                          |
| `vbot:onCallFailed`                                                      | `{ cause: { code?: string; message?: string; raw?: any } }` | Call failed (busy / rejected / timeout / mic...).    |
| `vbot:onVerificationFailed`                                              | `{ reason: string }`                                        | Turnstile token missing, expired, or rejected.       |
| `vbot:onSessionInit`                                                     | `{ expiresAt: number }`                                     | Session initialized successfully (TTL in ms).        |
| `vbot:onSessionExpired`                                                  | -                                                           | Session expired; call `init()` again.                |

### 7.2. Error Codes

| Code                            | Default Message               | Notes                                 |
| ------------------------------- | ----------------------------- | ------------------------------------- |
| `MIC_NOT_AVAILABLE`             | Microphone not found          | No mic / mic permission denied        |
| `CALL_BUSY`                     | Line busy                     | -                                     |
| `CALL_REJECTED`                 | Call rejected                 | -                                     |
| `CALLEE_NOT_FOUND`              | Recipient not found           | -                                     |
| `CALLEE_UNAVAILABLE`            | Recipient unavailable         | -                                     |
| `CALL_TIMEOUT`                  | Connection timed out          | -                                     |
| `CALL_FAILED`                   | Call failed                   | -                                     |
| `TURNSTILE_VERIFICATION_FAILED` | Turnstile verification failed | Missing or invalid Turnstile token    |
| `SESSION_EXPIRED`               | Session has expired           | Session expired                       |
| `SESSION_NOT_INITIALIZED`       | Session not initialized       | `connect()` called before `init()`    |
| `SESSION_INIT_FAILED`           | Failed to initialize session  | Error initializing session            |

## 8. UI Preview

![Call button UI](/WebQuickDialWidget/Picture4.png)

![Phone number input UI](/WebQuickDialWidget/Picture5.png)

![Calling UI](/WebQuickDialWidget/Picture6.png)
