---
outline: deep
---

# Calls

Guide to listening for events, fetching hotlines, making outgoing calls, handling incoming calls, and controlling active calls on the VBot Android SDK (`1.x`).

## 1. Listening for Events (`ClientListener`)

Subclass `ClientListener` (open class), override the callbacks you need, and register it via `addListener`:

```kotlin
private val listener = object : ClientListener() {
    // Account connected successfully
    override fun onUserConnected(displayName: String) {
    }

    // Account registration state changed (None, Ok, Error, Progress)
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {
    }

    // Call state changed (Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected)
    override fun onCallState(state: CallState) {
    }

    // Call end reason and party
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier, or unknown
    }

    // Triggered on INCOMING calls - Used to reconcile the call with your system
    override fun onExternalCallId(externalCallId: String) {
    }

    // Microphone mute state changed
    override fun onCallMuteStateChanged(muted: Boolean) {
    }

    // Call connection lost
    override fun onNetworkUnreachable() {
    }

    // Error occurred
    override fun onErrorCode(erCode: Int, message: String) {
    }
}

// Register the event listener
client.addListener(listener)

// Unregister when the screen / service is destroyed
client.removeListener(listener)
```

`addListener` / `removeListener` are thread-safe and support registering multiple listeners simultaneously.

## 2. Fetch the Hotline List

```kotlin
// Suspend function - Must run inside a CoroutineScope
val hotlines = client.getHotlines() // Returns null on error -> check onErrorCode

// Each Hotline item contains:
// - name: Hotline display name
// - phoneNumber: Hotline phone number
```

## 3. Make an Outgoing Call (`startOutgoingCall`)

```kotlin
val externalCallId = generateId() // Optional, max 32 characters [a-z0-9]
client.startOutgoingCall(
    hotline = "1900xxxx",
    phone = "0901234567",
    externalCallId = externalCallId
) { _, error ->
    if (error != null) {
        // Failed before ringing (e.g., VBotEndCallReason.anotherCallInProgress)
    }
}
```

| Parameter | Required | Description |
| --- | --- | --- |
| `hotline` | Yes | Hotline number used as the outbound caller ID (can be empty if no specific number is selected) |
| `phone` | Yes | Destination phone number to call |
| `externalCallId` | No | External correlation ID from your system, sent via the `X-exc-id` header |

- The `VBotCompletion<Unit>` completion callback is **optional** - The SDK also provides an overload without a completion parameter.

<div class="note">
<strong>Notes on <code>externalCallId</code>:</strong><br/>
The <code>externalCallId</code> value passed in must satisfy the following requirements:
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

## 4. Handle Incoming Calls

When a call payload arrives from Firebase Cloud Messaging (FCM), forward that payload to the SDK to present the incoming call (see full setup in [Push Notifications](/en/android-sdk/push-notification)):

```kotlin
// Pass the incoming call payload to the SDK (must contain keys "transId" and "offCall")
client.notificationCall(payloadHashMap)

// Accept / Answer the incoming call
client.answerCall()

// Decline the incoming call (true = report Busy Here)
client.declineIncomingCall(isBusy = true)
```

## 5. In-Call Controls

```kotlin
// End the current call
client.endCall()

// Mute / Unmute microphone
client.muteCall(enable = true)
val isMuted = client.isCallMute()

// Turn Speakerphone On / Off
client.onOffSpeaker(enable = true)
val isSpeaker = client.isSpeakerOn()

// Send DTMF digits
client.sendDTMF("1")

// Call duration (seconds) or null
val durationSec = client.getDuration()

// Get caller URI / display name
val remoteName = client.callName()

// Check whether there is an active call
val active = client.hasActiveCall()
```

---

**See also:**
- [Error Codes & Enums](/en/android-sdk/error-codes) - Full list of `VBotEndCallReason`, carrier statuses, and `VBotError` handling
- [Push Notifications](/en/android-sdk/push-notification) - Integrate FCM to receive calls when the app is in the background or terminated
- [Changelog](/en/android-sdk/changelog) - Release history for `1.x` versions
