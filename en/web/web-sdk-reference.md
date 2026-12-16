---
outline: deep
---

# API Reference & Error Codes

Complete reference for methods, events, the `CallData` object, and end-call reason codes of **VBot Web SDK (`1.x`)**.

## 1. Methods on `<vbot-widget>`

Call these methods directly on the `<vbot-widget>` DOM element:

```javascript
const widget = document.querySelector("vbot-widget");
```

| Method | Parameters | Return Type | Description |
| :--- | :--- | :--- | :--- |
| `updateWidgetConfig(config)` | `VBotWidgetConfig` | `void` | Update widget configuration at runtime. |
| `makeCall(phone, hotline?, externalCallId?)` | `string, string?, string?` | `Promise<void>` | Place an outbound call to `phone`. Optional `hotline` and `externalCallId` for CRM reconciliation. |
| `answerCall()` | - | `Promise<void>` | Answer an incoming call. |
| `hangupCall()` | - | `Promise<void>` | End the current call or reject an incoming call. |
| `sendDTMF(tone)` | `string` | `void` | Send a DTMF tone during an active call. |
| `getHotlines()` | - | `Promise<Hotline[]>` | Return the list of hotlines configured for the account. |
| `showCallUI()` | - | `void` | Open the dialpad UI or restore the active call screen. |
| `dismissCallUI()` | - | `void` | Hide the widget overlay UI. |
| `setAudioInputDevice(deviceId)` | `string` | `Promise<boolean>` | Switch the microphone device by Device ID. |
| `setAudioOutputDevice(deviceId)` | `string` | `Promise<boolean>` | Switch the speaker/headset output device by Device ID. |
| `toggleMuteMicrophone()` | - | `void` | Toggle microphone mute for the current call. |
| `isMicrophoneMuted()` | - | `boolean` | Check whether the microphone is currently muted. |
| `setDialHotline(hotline)` | `string \| null` | `void` | Change the currently selected hotline on the dialpad. |
| `getCallState()` | - | `string` | Get the current call state (`idle`, `dialing`, `ringing`, `in-call`, `ended`). |
| `getCallData()` | - | `CallData \| null` | Get detailed information about the current call. |

<div class="note">
<strong><code>externalCallId</code> format rules:</strong>
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must not contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

---

## 2. Events (`CustomEvent`)

The `<vbot-widget>` element dispatches Custom Events to track call states and integrate with your CRM:

```javascript
widget.addEventListener("vbot:onCallIncoming", (event) => {
  console.log("Incoming call details:", event.detail);
});
```

### Event List

| Event Name | Payload (`event.detail`) | Description |
| :--- | :--- | :--- |
| `vbot:onDial` | `{ phoneNumber: string }` | Fired when the user clicks Call on the built-in SDK dialpad (cancelable). |
| `vbot:onConnecting` | - | Starts establishing connection to the contact center. |
| `vbot:onConnected` | - | Connected to the contact center server successfully. |
| `vbot:onDisconnected` | - | Disconnected from the contact center server. |
| `vbot:onUserConnected` | - | Account registered online successfully. |
| `vbot:onUserDisconnected` | - | Account unregistered (offline). |
| `vbot:onUserConnectionFailed` | `{ error: string }` | Account registration failed. |
| `vbot:onCallIncoming` | `{ callData: CallData }` | An incoming call from a customer has arrived. |
| `vbot:onCallProgress` | `{ callData: CallData }` | Outbound call is ringing. |
| `vbot:onCallAccepted` | `{ callData: CallData }` | The call has been connected (answered). |
| `vbot:onCallEnded` | `{ callData: CallData }` | The call ended normally or ended after a failure. |
| `vbot:onCallFailed` | `{ error: string, callData: CallData }` | The call failed (busy, rejected, connection/microphone error, etc.). See event sequence below. |
| `vbot:onCallStateChange` | `{ state: CallState }` | Call state changed (`idle`, `dialing`, `ringing`, `in-call`, `ended`). |
| `vbot:onCallDuration` | `{ duration: number }` | Call duration update in seconds. |
| `vbot:onHotlinesUpdated` | `{ hotlines: Hotline[] }` | Available hotlines list has been loaded. |
| `vbot:onError` | `{ message: string }` | System error emitted by the SDK. |
| `vbot:onWarning` | `{ message: string }` | System warning emitted by the SDK. |
| `vbot:onInfo` | `{ message: string }` | Status notice or system information (e.g. missed call). |

### Event Sequence on Call Failure

When a call fails, the SDK dispatches events in the following order:

1. Dispatches **`vbot:onCallFailed`** first with the error message and `callData`:
   ```javascript
   widget.addEventListener("vbot:onCallFailed", (event) => {
     const { error, callData } = event.detail;
     console.error("Call error:", error);
     console.log("End reason code:", callData.endReason); // VBotEndCallReasonKey
     console.log("Ended by:", callData.endedBy);          // VBotCallEndParty
     console.log("Response code:", callData.code);        // e.g. 486, 408, 603...
   });
   ```
2. Then, the SDK releases the media stream, resets the state to `idle`, and dispatches **`vbot:onCallEnded`** (with `callData.status` set to `'failed'`).

::: tip Cases where `vbot:onCallFailed` is not dispatched
- **Missed call (`incoming_call_timeout`)**: When an incoming call times out, the SDK only dispatches `vbot:onInfo` and `vbot:onCallEnded` (it does not dispatch `vbot:onCallFailed` so it is not confused with a connection error).
- **Caller canceled (`caller_canceled`)**: When the caller hangs up before the callee answers, the SDK transitions directly to `vbot:onCallEnded`.
:::

### Intercepting Calls (`vbot:onDial`)

The `vbot:onDial` event supports `event.preventDefault()` to defer placing the call. This is commonly used when you need to call a backend API first to create a call history record and obtain an `externalCallId`:

```javascript
widget.addEventListener("vbot:onDial", async (event) => {
  // 1. Defer the call
  event.preventDefault();

  const phoneNumber = event.detail.phoneNumber;

  try {
    // 2. Create a call history record in your CRM and retrieve ExternalCallId
    const res = await VbotService.createCallHistory({
      phoneNumber,
      ContextType: currentContextType,
      EntityId: currentEntityId,
    });

    // 3. Place the call with ExternalCallId
    widget.makeCall(phoneNumber, undefined, res.ExternalCallId);
  } catch (error) {
    console.error("Failed to initialize call:", error);
  }
});
```

---

## 3. `CallData` Object

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique identifier of the call within the SDK session. |
| `phoneNumber` | `string` | Counterparty phone number (the caller's number for incoming calls or the dialed number for outgoing calls). |
| `displayName` | `string \| undefined` | Display name of the counterparty (if available). |
| `direction` | `'incoming' \| 'outgoing'` | Call direction (`incoming` or `outgoing`). |
| `startTime` | `Date` | Timestamp when the call connection session started. |
| `endTime` | `Date \| undefined` | Timestamp when the call ended. |
| `externalCallId` | `string \| undefined` | Call ID from an external CRM system passed when dialing out, or provided in incoming call metadata. |
| `status` | `CallState` | Final status of the call (`'dialing'`, `'ringing'`, `'in-call'`, `'ended'`, `'failed'`). |
| `endReason` | `VBotEndCallReasonKey` | Standardized end-call reason code (see lookup table below). |
| `endedBy` | `VBotCallEndParty` | Party that triggered the call termination (`'caller'`, `'callee'`, `'server'`, `'carrier'`, `'system'`, `'unknown'`). |
| `code` | `number \| undefined` | Standard response code (e.g. `200`, `486`, `408`, `402`, `403`...). |
| `errorMessage` | `string \| undefined` | Detailed error message string when the call ends unsuccessfully. |

---

## 4. End-Call Reason Codes

### Ending Party (`VBotCallEndParty`)

| Value (`endedBy`) | Ending Party | Description |
| :--- | :--- | :--- |
| `'caller'` | Caller | The initiating party hung up or canceled the connection. |
| `'callee'` | Callee | The receiving party rejected the call or hung up. |
| `'server'` | VBot Server | The VBot contact center server terminated the call (insufficient balance, expired plan, call blocked, etc.). |
| `'carrier'` | Telecom Carrier | The mobile/fixed-line carrier rejected the connection (subscriber unreachable, unsupported route, etc.). |
| `'system'` | Client SDK System | The client device detected an issue (timeout, microphone error, connection drop, etc.). |
| `'unknown'` | Unknown | Insufficient information to accurately determine which party ended the call. |

### Reason Code Catalog (`VBotEndCallReasonKey`)

| Reason Code (`endReason`) | Response Code (`code`) | Typical Ending Party (`endedBy`) | Meaning & Detailed Description |
| :--- | :--- | :--- | :--- |
| `normal` | `200` | `caller` / `callee` | Call completed and ended normally. |
| `busy` | `486` | `callee` | Subscriber is busy, on another call, or pressed busy. |
| `caller_canceled` | `487` | `caller` | Caller hung up/canceled before the callee answered. |
| `decline` | `603` | `callee` | Callee actively rejected the incoming call. |
| `temporarily_unavailable` | `480` | `carrier` | Subscriber is temporarily unreachable or out of coverage. |
| `destination_not_found` | `404` | `carrier` / `server` | Destination phone number does not exist or could not be found on the telecom network. |
| `destination_gone` | `410` | `server` | Destination phone number or account is no longer active on the system. |
| `recipient_absent` | `480` | `carrier` | Recipient is unavailable or their device is not registered online. |
| `time_out` | `408` | `system` / `server` | Outbound call setup timed out without a response from the server. |
| `incoming_call_timeout` | `408` | `system` | Incoming call rang until timeout without an agent answering (Missed call). |
| `do_not_disturb` | `480` | `carrier` / `callee` | Destination subscriber has Do Not Disturb (DND) enabled. |
| `do_not_call` | `603` | `server` / `carrier` | Phone number is on the Do Not Call (DNC) list. |
| `recipient_blocks_calls` | `603` | `carrier` / `callee` | Destination subscriber is blocking calls from this hotline/number. |
| `insufficient_balance` | `402` | `server` | Account or extension does not have enough balance to place the call. |
| `package_expired` | `403` | `server` | VBot contact center service plan has expired. |
| `project_expired` | `403` | `server` | Contact center project has expired or been suspended. |
| `unauthenticated` | `401` / `403` | `server` | Call authentication failed; token or credentials are invalid. |
| `member_not_activated` | `403` | `server` | Member account has not been activated on VBot. |
| `member_not_in_project` | `403` | `server` | Member does not belong to this contact center project. |
| `user_not_in_group` | `403` | `server` | User does not belong to the configured call group. |
| `hotline_telco_not_supported` | `488` | `server` / `carrier` | Selected hotline does not support calling the destination subscriber's carrier. |
| `telco_not_found` | `404` | `server` | Could not identify the telecom carrier of the destination phone number. |
| `call_interval_not_allowed` | `403` | `server` | Interval between consecutive calls is not permitted (dialing too fast). |
| `incorrect_information` | `400` | `server` | Invalid call information or phone number syntax. |
| `invalid_parameter` | `488` | `server` | Invalid call setup request parameters. |
| `connection_error` | `500` / `503` | `system` / `server` | Call connection error or server is overloaded. |
| `transmission_error` | `500` | `system` / `carrier` | Media packet transmission error or telecom infrastructure issue. |
| `microphone_permission_denied` | `0` | `system` | User denied Microphone access permission in the browser. |
| `network_error` | `0` | `system` | Internet connection lost or connection to the contact center server interrupted. |
| `unknown_error` | `0` | `unknown` | Other unknown error. |

---

**See also:**
- [Quick Start & Configuration](/en/web/web-sdk) — Embed the widget and basic configuration
- [Headless, Theme & Frameworks](/en/web/web-sdk-frameworks) — Headless mode, CSS Variables, and React/Next.js/Vue integration
