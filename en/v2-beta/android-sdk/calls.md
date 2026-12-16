---
outline: deep
---

# Calls

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. See the stable release at [Android SDK (1.x)](/en/android-sdk/calls).

Starting from version `2.0.0`, all operations for placing, controlling, and listening to events across **contact center voice calls**, **1-on-1 voice/video calls**, and **Group Calls** are unified on `VBotClient` and `ClientListener`.

The SDK automatically enforces mutual exclusion across all channels. If a call or online meeting is already active when you start a new session, the SDK immediately returns `VBotEndCallReason.anotherCallInProgress` (`2011`).

## 1. Contact Center Outbound Voice Calls

Use `startCall(phone, hotline, externalCallId, completion)` or `startCallAwait(...)` (retrieve available hotline numbers via `client.getHotlines` / `client.getHotlinesAwait()`):

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val externalCallId = generateId() // Optional, max 32 characters [a-z0-9]

// Option 1: Callback on the Main thread
client.startCall(
    phone = "0901234567",
    hotline = "1900xxxx",         // Can pass empty string "" if no specific hotline is chosen
    externalCallId = externalCallId
) { _, error ->
    if (error != null) {
        // Failed before ringing (e.g., anotherCallInProgress = 2011)
    }
}

// Option 2: Coroutine suspend
lifecycleScope.launch {
    try {
        client.startCallAwait(
            phone = "0901234567",
            hotline = "1900xxxx",
            externalCallId = externalCallId
        )
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.startCall("0901234567", "1900xxxx", externalCallId, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
        String message = error.getMessage();
    }
});
```

:::

<div class="note">
<strong>Notes on <code>externalCallId</code>:</strong>
<ul>
  <li>Maximum length: <strong>32 characters</strong>.</li>
  <li>Use only lowercase letters (<code>a</code>–<code>z</code>) and digits (<code>0</code>–<code>9</code>).</li>
  <li>Must <strong>not</strong> contain special characters, uppercase letters, or spaces.</li>
</ul>
</div>

## 2. 1-on-1 Voice/Video Calls & Group Calls (`VBotCallOptions`)

Pass a `Context` and `VBotCallOptions` (`userId` or `externalUserId`, `callerName`, `video`, `presentUI`) to `startCall(context, options, completion)` or `startCallAwait(context, options)`:

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val options = VBotCallOptions(
    externalUserId = "ext-user-123", // Or pass userId = "user-123"
    callerName = "Alex Nguyen",
    video = true,
    presentUI = null                 // null: follows !VBotConfig.useCustomUI; true/false to override for this call
)

// Option 1: Callback
client.startCall(context = this, options = options) { _, error ->
    if (error != null) {
        // error.code / error.message
    }
}

// Option 2: Coroutine suspend
lifecycleScope.launch {
    try {
        client.startCallAwait(context = this@MainActivity, options = options)
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotCallOptions options = VBotCallOptions.builder()
        .externalUserId("ext-user-123") // Or .userId("user-123")
        .callerName("Alex Nguyen")
        .video(true)
        .presentUI(true)                // Or null to follow VBotConfig.useCustomUI
        .build();

client.startCall(this, options, (res, error) -> {
    if (error != null) {
        int code = error.getCode();
        String message = error.getMessage();
    }
});
```

:::

| `VBotCallOptions` Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `userId` | `String?` | `null` | Recipient's VBot account ID (used when calling by internal ID) |
| `externalUserId` | `String?` | `null` | Partner system user ID (either `userId` or `externalUserId` is required) |
| `callerName` | `String?` | `null` | Display name for the call |
| `video` | `Boolean` | `false` | `true`: video call; `false`: voice-only call |
| `presentUI` | `Boolean?` | `null` | `null`: follows `!VBotConfig.useCustomUI`; `true`/`false`: overrides for this call |

> If the app only includes `VBotPhoneSDKAndroid-Public` or sets `enableMeet = false`, calling `startCall(context, options)` returns `VBotEndCallReason.featureUnavailable` (`2045`).

## 3. Call & Audio Controls

The control methods below route uniformly across **contact center calls**, **1-on-1 calls**, and **Group Calls**:

::: code-group

```kotlin [Kotlin]
// Check whether a session is currently active
val active: Boolean = client.hasActiveCall()

// Answer an incoming ringing call
client.answerCall { _, error ->
    if (error != null) { /* error.code / error.message */ }
}

// Decline an incoming ringing call (isBusy = true sends 486 Busy, false sends 603 Decline)
client.declineCall(isBusy = true)

// End the active call (also available as endCallAwait())
client.endCall { _, error ->
    if (error != null) { /* error.code / error.message */ }
}

// Reopen a minimized built-in call screen (returns false if useCustomUI = true or no session is active)
val reopened: Boolean = client.openActiveCallUI(this)

// Mute / unmute the microphone (true = muted, false = unmuted)
client.setMuted(true)
val muted: Boolean = client.isMuted()

// Enable / disable the speakerphone (true = speakerphone, false = earpiece/default)
client.setSpeakerEnabled(true)
val speakerOn: Boolean = client.isSpeakerOn()

// Send DTMF tones (only applies to contact center calls; safe no-op for 1-on-1 / Group Calls)
client.sendDTMF("123#")

// Call duration (seconds): null when idle, in an online meeting, or in an unconnected 1-on-1 call; 0 while PBX is ringing
val durationSec: Int? = client.getDuration()

// Remote party's display name / current call title (or null)
val remoteName: String? = client.callerName()
```

```java [Java]
boolean active = client.hasActiveCall();
client.answerCall();
client.declineCall(true);
client.endCall();
boolean reopened = client.openActiveCallUI(this);

client.setMuted(true);
boolean muted = client.isMuted();

client.setSpeakerEnabled(true);
boolean speakerOn = client.isSpeakerOn();

client.sendDTMF("123#");

Integer durationSec = client.getDuration();
String remoteName = client.callerName();
```

:::

## 4. Listening for Events (`ClientListener`)

`ClientListener` (`com.vpmedia.sdkvbot.client.ClientListener`) dispatches all callbacks on the **Android Main thread**. `addListener` and `removeListener` are thread-safe and support registering multiple listeners simultaneously.

::: code-group

```kotlin [Kotlin]
private val listener = object : ClientListener() {
    // Contact center account registration state (Progress, Ok, Error, None)
    override fun onAccountRegistrationState(status: AccountRegistrationState, reason: String) {}

    // Account connected successfully via connect()
    override fun onUserConnected(displayName: String) {}

    // Device lost network connectivity
    override fun onNetworkUnreachable() {}

    // Incoming call received (contact center calls, 1-on-1 voice/video calls, and Group Call invitations)
    override fun onIncomingCall(callerName: String, video: Boolean) {}

    // Receives externalCallId on incoming calls — used to correlate with your system
    override fun onExternalCallId(externalCallId: String) {}

    // Call state changed: Null, Calling, Incoming, Early, Connecting, Confirmed, Disconnected
    override fun onCallState(state: CallState) {}

    // 1-on-1 call added participants and transitioned to a Group Call
    override fun onCallUpgradedToGroup(callId: String, roomCode: String?) {}

    // Call end reason and ending party (single 2-parameter signature starting in v2.0.0)
    override fun onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty) {
        // reason.code / reason.key / reason.description
        // endedBy: caller, callee, system, server, carrier, or unknown
    }

    // Microphone mute state changed (muted == true means the mic is muted)
    override fun onCallMuteStateChanged(muted: Boolean) {}

    // Speakerphone state changed (speakerOn == true means speakerphone is active)
    override fun onCallSpeakerStateChanged(speakerOn: Boolean) {}

    // User minimized the built-in call screen while the session is still active
    override fun onActiveUiDismissed() {
        // Call client.openActiveCallUI(activity) when the user taps to return to the call
    }

    // Error reported by the SDK or server
    override fun onErrorCode(code: Int, message: String) {}
}

client.addListener(listener)
// Unregister in onDestroy() to prevent memory leaks:
// client.removeListener(listener)
```

```java [Java]
private final ClientListener listener = new ClientListener() {
    @Override
    public void onUserConnected(@NonNull String displayName) {}

    @Override
    public void onIncomingCall(@NonNull String callerName, boolean video) {}

    @Override
    public void onCallState(@NonNull CallState state) {}

    @Override
    public void onCallUpgradedToGroup(@NonNull String callId, @Nullable String roomCode) {}

    @Override
    public void onCallEnded(@NonNull VBotEndCallReason reason, @NonNull VBotCallEndParty endedBy) {}

    @Override
    public void onCallMuteStateChanged(boolean muted) {}

    @Override
    public void onCallSpeakerStateChanged(boolean speakerOn) {}

    @Override
    public void onActiveUiDismissed() {}

    @Override
    public void onErrorCode(int code, @NonNull String message) {}
};

client.addListener(listener);
// When releasing: client.removeListener(listener);
```

:::

::: info Separating Group Call and Online Meeting Lifecycles
When you are in a 1-on-1 call and invite additional participants, the SDK emits `onCallUpgradedToGroup(callId, roomCode)`. When the Group Call ends (whether hung up locally or ended for everyone by the initiator), the SDK **only emits `onCallEnded(reason, endedBy)`** — it **never** emits Online Meeting callbacks (`onMeetingJoined`, `onMeetingLeft`, `onMeetingEndedForAll`).
:::

## See Also

- [Online Meetings](/en/v2-beta/android-sdk/meetings) — Create and join online meetings (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Custom UI](/en/v2-beta/android-sdk/custom-ui) — Build custom call screens using `CallSession`
- [Error Codes & Enums](/en/v2-beta/android-sdk/error-codes) — Full list of `VBotEndCallReason` codes
