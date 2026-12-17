---
outline: deep
---

# Custom UI

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. Disable the built-in screens to build your own UI with Compose or XML.

Guide to disabling all built-in VBot SDK screens so your Android app can render its own Custom UI, combining `VBotClient` for contact center calls and `VBotPhoneMeet.from(client)` for 1-on-1 calls, Group Calls, and Online Meetings.

::: info Applicable Version
This guide applies to `v2.0.0` with the `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` module (`minSdk 24`). If you only integrate contact center voice calls with `VBotPhoneSDKAndroid-Public:2.0.0`, your app only needs `VBotClient` + `ClientListener`.
:::

## 1. API Separation in Custom UI Mode

When Custom UI is enabled, the SDK still handles the full connection, audio, video, and incoming push notification lifecycle, but **never opens any built-in library UI screen**:

| Business Flow | Primary Control & Observation APIs | Behavior in Custom UI Mode |
| --- | --- | --- |
| **Contact Center Calls (Hotline)** | `VBotClient` + `ClientListener` (`onIncomingCall`, `onCallState`) | **Does not create a `CallSession`.** All contact center calls are received and controlled directly via `VBotClient` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `sendDTMF`, `getDuration`, `callerName`). `openActiveCallUI(...)` returns `false`. |
| **1-on-1 Calls / Group Calls** | `VBotPhoneMeet.from(client)` → `CallSession` (and `MeetingRoom` after transitioning to a Group Call) | The SDK still posts a status-bar incoming call notification (with `fullScreenIntent` disabled), skips the built-in incoming/in-call screens, and emits `CallSession` via `incomingCallSessionFlow` / `activeCallSessionFlow`. |
| **Online Meetings (Meeting)** | `VBotPhoneMeet.from(client)` → `MeetingRoom` | Skips the built-in PreJoin and meeting screens. If `createMeeting` is called with `showPreJoin = true` while UI is disabled, the SDK automatically skips the PreJoin step and returns `roomCode` immediately. |

::: tip Two-Way Synchronization Between `VBotClient` and `CallSession` / `MeetingRoom`
You can still invoke control methods on `VBotClient` (`answerCall()`, `declineCall()`, `endCall()`, `setMuted()`, `setSpeakerEnabled()`, `leaveMeeting()`, `endMeetingForAll()`). The SDK automatically syncs them to the active `CallSession` / `MeetingRoom` while continuing to trigger `ClientListener` callbacks.
:::

## 2. Enabling Custom UI Mode

You can disable the built-in UI **globally** when initializing the SDK or **per call / meeting session**.

### Enable Globally via `VBotConfig`

Set `useCustomUI = true` in `VBotConfig`:

::: code-group

```kotlin [Kotlin]
val config = VBotConfig(
    environment = VBotEnvironment.STAGING,
    customBaseUrl = null,
    enableMeet = true,
    useCustomUI = true
)

val client = VBotClient(applicationContext)
if (!client.isSetup()) {
    client.setup(config)
}
```

```java [Java]
VBotConfig config = new VBotConfig(
        VBotEnvironment.STAGING,
        null, // customBaseUrl
        true, // enableMeet
        true  // useCustomUI
);

VBotClient client = new VBotClient(getApplicationContext());
if (!client.isSetup()) {
    client.setup(config);
}
```

:::

### Enable Per Call or Meeting Session (`presentUI = false`)

If your app uses the SDK's built-in UI on most screens but needs a custom UI for a specific flow, keep `useCustomUI = false` and pass `presentUI = false` in `VBotCallOptions`, `VBotMeetingOptions`, or `VBotGuestOptions`:

```kotlin
// Place a 1-on-1 call without opening the SDK screen
client.startCall(
    context,
    VBotCallOptions(
        externalUserId = "ext_user_02",
        callerName = "Alex Nguyen",
        video = true,
        presentUI = false
    )
) { _, error ->
    if (error != null) {
        // Handle error.code / error.message
    }
}

// Create and join a meeting without opening the SDK PreJoin or meeting screen
client.createMeeting(
    context,
    VBotMeetingOptions(
        title = "Project Sync",
        showPreJoin = true, // Automatically skips PreJoin when presentUI = false
        presentUI = false
    )
) { roomCode, error ->
    // roomCode is returned as soon as initialization succeeds
}
```

In Java, use the corresponding `Builder` (for example, `VBotCallOptions.builder().externalUserId("ext_user_02").presentUI(false).build()`).

## 3. AndroidManifest & `onNewIntent` Setup for Incoming Call Notifications

When `useCustomUI = true`, the SDK still posts incoming call notifications with direct answer / decline actions, but routes taps to your app's launcher `Activity` instead of opening an internal library screen.

For smooth handling during warm starts, set `android:launchMode="singleTop"` on your launcher `Activity` in `AndroidManifest.xml` and update the intent in `onNewIntent`:

```xml
<activity
    android:name=".MainActivity"
    android:exported="true"
    android:launchMode="singleTop">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>
</activity>
```

```kotlin
override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
}
```

After the user taps the answer button on the notification or calls `session.accept()` (or `client.answerCall()`) from your custom UI, your app only needs to observe `VBotPhoneMeet.from(client)` to update the UI accordingly.

## 4. Accessing Call & Meeting Sessions via `VBotPhoneMeet`

Import the `com.vpmedia.sdkvbot.meet.VBotPhoneMeet` facade from the `VBotPhoneSDKAndroid-Meet` module. Always check `VBotPhoneMeet.isSupported(client)` (or `client.isMeetAvailable()`) before accessing it in case your app disables video/meeting features:

| Member (`VBotPhoneMeet`) | Type | Description |
| --- | --- | --- |
| `VBotPhoneMeet.isSupported(client)` | `Boolean` | Checks whether `VBotClient` includes the Meet module and has successfully connected video/group calling and meeting capabilities. |
| `VBotPhoneMeet.from(client)` | `VBotPhoneMeet` | Returns the `VBotPhoneMeet` facade bound to the current `VBotClient` instance. |
| `activeCallSession` | `CallSession?` | Currently active 1-on-1 call / Group Call session. |
| `activeCallSessionFlow` | `StateFlow<CallSession?>` | State flow emitting whenever a call session starts, changes, or ends (`null`). |
| `incomingCallSessionFlow` | `SharedFlow<CallSession>` | Event flow emitting immediately when an incoming 1-on-1 call or Group Call invitation begins ringing. |
| `activeMeetingRoom` | `MeetingRoom?` | Currently active standalone **Meeting Room** session (applies only to `createMeeting`, `joinMeeting`, `joinAsGuest`). For a **Group Call** upgraded from a 1-on-1 call, read `activeCallSession?.meetingRoom`. |
| `activeMeetingRoomFlow` | `StateFlow<MeetingRoom?>` | State flow emitting when joining or leaving a standalone **Meeting Room** (`createMeeting`, `joinMeeting`, `joinAsGuest`). |
| `meetClient` | `VBotMeetClient?` | Session-level call/meeting client (returns `null` if not connected). |

::: warning Avoiding `CallState` Name Collision
`com.vpmedia.sdkvbot.en.CallState` is used for contact center calls on `ClientListener.onCallState`, whereas `vn.vbot.meet.core.call.CallState` is used for `CallSession.state`. When importing both in the same Kotlin file, define import aliases:

```kotlin
import com.vpmedia.sdkvbot.en.CallState as HotlineCallState
import vn.vbot.meet.core.call.CallState as MeetCallState
```
:::

## 5. `CallSession` Reference (1-on-1 Calls & Group Calls)

`vn.vbot.meet.core.call.CallSession` manages the complete state and actions for 1-on-1 calls as well as adding participants to transition into a **Group Call**.

### Call Session State Lifecycle (`CallState`)

```text
IDLE ──▶ CALLING / DIALING (outgoing) ──▶ CONNECTING ──▶ CONNECTED ──▶ ENDED
 │                                                      │    ▲
 └──▶ RINGING (incoming) ───────────────────────────────┘    │
                                                         RECONNECTING
  When inviting participants during a 1-on-1 call:
  CONNECTED ──▶ UPGRADING ("Switching to Group Call...") ──▶ ESCALATED ──▶ ENDED
```

### Public Properties & `StateFlow`s

| Member | Type | Meaning |
| --- | --- | --- |
| `id` | `String` | Stable local session identifier for UI lists/keys. |
| `direction` | `CallDirection` | Call direction (`CallDirection.INCOMING`, `CallDirection.OUTGOING`). |
| `callId` | `StateFlow<String>` | System call identifier. |
| `state` | `StateFlow<CallState>` | Session state: `IDLE`, `CALLING`, `DIALING`, `RINGING`, `CONNECTING`, `CONNECTED`, `RECONNECTING`, `UPGRADING`, `ESCALATED`, `ENDED`. |
| `callerName` | `StateFlow<String?>` | Display name of the caller / remote party. |
| `peerUserId` | `StateFlow<String?>` | Remote party's VBot member ID (if available). |
| `fromExternalUserId`, `toExternalUserId` | `StateFlow<String?>` | Partner system user identifiers (external IDs) for both ends of the call. |
| `video` | `StateFlow<Boolean>` | `true` for a video call, `false` for voice-only. |
| `roomName`, `meetingId` | `StateFlow<String?>` | Group Call session code/ID after upgrading (from `UPGRADING` onward). |
| `connectionQuality` | `StateFlow<VBotConnectionQuality>` | Current network quality (`EXCELLENT`, `GOOD`, `POOR`, `LOST`, `UNKNOWN`). |
| `isMicEnabled` | `StateFlow<Boolean>` | Local microphone enabled state. |
| `isCameraEnabled` | `StateFlow<Boolean>` | Local camera enabled state. |
| `isFrontCamera` | `StateFlow<Boolean>` | `true` if using the front camera. |
| `isSpeakerEnabled` | `StateFlow<Boolean>` | `true` if audio is routed to the speakerphone. |
| `isScreenShareEnabled` | `StateFlow<Boolean>` | Screen sharing state (available only after transitioning to a Group Call). |
| `shouldPresentGroupCallUi` | `StateFlow<Boolean>` | Defaults to `true` when displaying Group Call UI (`false` only while still in 1-on-1 mode). Always check together with `state == CallState.ESCALATED` (or `meetingRoom != null`) when rendering the **Group Call** UI, and with `state == CallState.UPGRADING` when showing `"Switching to Group Call..."`. |
| `meetingRoom` | `StateFlow<MeetingRoom?>` | Non-`null` once the call transitions to a Group Call so you can read `remoteParticipants` and perform group operations. |
| `callStartedAtMillis` | `StateFlow<Long?>` | Timestamp (ms) when the call connected, for rendering a duration timer. |
| `error` | `StateFlow<VBotMeetException?>` | Most recent call session error (if any). |
| `events` | `SharedFlow<CallSessionEvent>` | Call session lifecycle event stream. |

### Control Methods

| Method | Description |
| --- | --- |
| `suspend fun accept()` | Accepts an incoming call (or Group Call invitation). |
| `suspend fun reject(reason: String? = null)` | Rejects an incoming call. |
| `fun cancel()` | Cancels an outgoing call before it is answered. |
| `suspend fun hangup()` | Leaves or ends the current call. |
| `suspend fun endForAll()` | Ends the call for all participants. |
| `suspend fun setMicrophoneEnabled(enabled: Boolean? = null): Boolean` | Enables/disables the microphone (pass `null` to toggle) and returns the new state. |
| `suspend fun setCameraEnabled(enabled: Boolean? = null): Boolean` | Enables/disables the camera (pass `null` to toggle) and returns the new state. |
| `suspend fun switchCamera()` | Switches between the front and rear cameras. |
| `fun setSpeakerEnabled(enabled: Boolean? = null): Boolean` | Enables/disables the speakerphone (pass `null` to toggle). |
| `suspend fun setScreenShareEnabled(enabled: Boolean, permissionData: Intent? = null): Boolean` | Enables/disables screen sharing (available only after transitioning to a Group Call; requires the Android screen capture permission `Intent`). |
| `fun inviteParticipant(userId: String? = null, externalUserId: String? = null)` | Invites another participant into the active call (automatically transitions to a **Group Call**). |
| `fun addObserver(handler: (CallSessionEvent) -> Unit): () -> Unit` | Registers an event observer and returns an unsubscribe function. |

::: info Handling Invites During a 1-on-1 Call
When you are in a 1-on-1 call and call `inviteParticipant(...)` (or receive notice that the remote party invited someone else), `CallSession.state` transitions through `UPGRADING` → `ESCALATED`, `shouldPresentGroupCallUi` is `true`, and `meetingRoom` becomes non-`null`. In your custom UI, keep **Group Call** wording consistent (`"Group Call"`, `"Switching to Group Call..."`, `"In call"`, `"Leave Call"`, `"End Call"`) and do not display meeting room terminology in this flow.
:::

## 6. `MeetingRoom` Reference (Online Meetings & Group Call Participants)

`vn.vbot.meet.core.meeting.MeetingRoom` represents an Online Meeting session (started via `createMeeting` / `joinMeeting` / `joinAsGuest`) or the upgraded session after a 1-on-1 call transitions to a **Group Call** (`callSession.meetingRoom`).

### Public Properties & `StateFlow`s

| Member | Type | Meaning |
| --- | --- | --- |
| `meetingId`, `roomName` | `StateFlow<String>`, `StateFlow<String?>` | Meeting identifier and room code/name. |
| `meeting` | `Meeting?` | Detailed metadata of the current meeting session (from `state.value.meeting`). |
| `identity`, `displayName` | `StateFlow<String?>` | Local participant's identity and display name in the session. |
| `isConnected` | `StateFlow<Boolean>` | Whether the session connection has completed. |
| `isGuest`, `isHost` | `StateFlow<Boolean>` | Distinguishes guest participants from the meeting host. |
| `isChatMuted` | `StateFlow<Boolean>` | Whether in-session chat is currently locked/muted. |
| `waitingRoomStatus` | `StateFlow<WaitingRoomStatus>` | Waiting room status (`IDLE`, `KNOCKING`, `ADMITTED`, `REJECTED`, `TIMEOUT`, `CANCELLED`, `ERROR`). |
| `remoteParticipants` | `StateFlow<List<MeetingParticipantInfo>>` | List of remote participants (`id`, `identity`, `name`, `isLocal`, `isSpeaking`, `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`). |
| `activeSpeakers` | `StateFlow<List<MeetingParticipantInfo>>` | List of currently speaking participants. |
| `localConnectionQuality` | `StateFlow<VBotConnectionQuality>` | Local connection quality. |
| `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`, `isSpeakerEnabled` | `StateFlow<Boolean>` | Local microphone, camera, screen share, and speakerphone states. |
| `availableAudioRoutes`, `selectedAudioRoute` | `StateFlow<List<AudioRouteInfo>>`, `StateFlow<AudioRouteInfo?>` | Available audio output devices and currently selected route (earpiece, speakerphone, Bluetooth, etc.). |
| `captionLang`, `captionSegments` | `StateFlow<String>`, `StateFlow<List<RawCaptionSegment>>` | Selected caption language and real-time caption segments. |
| `pendingKnocks` | `StateFlow<List<KnockRequest>>` | List of waiting room admission requests pending host approval. |
| `chat`, `captions` | `MeetingChatFacade`, `MeetingCaptionsFacade` | API facades for managing in-session chat messages and captions. |
| `events` | `SharedFlow<MeetingRoomEvent>` | Real-time room event stream. |

### Control Methods

| Method | Description |
| --- | --- |
| `suspend fun setMicrophoneEnabled(enabled: Boolean)` | Enables/disables the local microphone. |
| `suspend fun setCameraEnabled(enabled: Boolean)` | Enables/disables the local camera. |
| `suspend fun switchCamera()` | Switches between front and rear cameras. |
| `fun availableAudioRoutes(): List<AudioRouteInfo>` / `fun selectedAudioRoute(): AudioRouteInfo?` | Reads available audio routes and the currently active route. |
| `fun selectAudioRoute(route: AudioRouteInfo)` / `fun setSpeakerEnabled(enabled: Boolean)` | Switches the audio route or enables/disables the speakerphone. |
| `suspend fun setScreenShareEnabled(enabled: Boolean, mediaProjectionPermissionResultData: Intent? = null)` | Enables/disables screen sharing. |
| `suspend fun muteParticipant(identity: String, trackSid: String? = null, kind: MuteTrackKind? = null): MuteParticipantResponse` | Mutes another participant's microphone/camera (host only). |
| `suspend fun removeParticipant(identity: String, ban: Boolean = false): RemoveParticipantResponse` | Removes a participant from the session (set `ban = true` to prevent rejoining). |
| `suspend fun listKnocks(): List<KnockRequest>` / `suspend fun admitKnock(knockId: String): KnockActionResponse` / `suspend fun rejectKnock(knockId: String): KnockActionResponse` | Lists, admits, or rejects users waiting in the waiting room. |
| `fun watchHostKnocks(pollIntervalMillis: Long = 5_000L): () -> Unit` | Polls waiting room requests automatically (returns a stop function). |
| `suspend fun switchCaptionLanguage(lang: String)` / `fun getVisibleCaptions(lang: String? = null): List<RawCaptionSegment>` | Switches the caption language and fetches currently visible caption lines. |
| `suspend fun disconnect()` | Leaves the current session (or use `client.leaveMeeting()`). |
| `suspend fun endMeeting(): MessageResponse` | Ends the session for all participants (or use `client.endMeetingForAll()`). |
| `fun addObserver(handler: (MeetingRoomEvent) -> Unit): () -> Unit` | Registers an observer for `MeetingRoomEvent`s. |

## 7. Complete Examples (Jetpack Compose & Java)

::: code-group

```kotlin [Kotlin + Jetpack Compose]
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import com.vpmedia.sdkvbot.client.VBotClient
import com.vpmedia.sdkvbot.meet.VBotPhoneMeet
import kotlinx.coroutines.launch
import vn.vbot.meet.core.call.CallSession
import vn.vbot.meet.core.call.CallState as MeetCallState
import vn.vbot.meet.core.meeting.MeetingRoom

@Composable
fun CustomCallHost(client: VBotClient) {
    if (!VBotPhoneMeet.isSupported(client)) return

    val meet = VBotPhoneMeet.from(client)
    val callSession by meet.activeCallSessionFlow.collectAsState(initial = meet.activeCallSession)
    val meetingRoom by meet.activeMeetingRoomFlow.collectAsState(initial = meet.activeMeetingRoom)

    when {
        callSession != null -> CustomCallOverlay(session = callSession!!)
        meetingRoom != null -> CustomMeetingBadge(room = meetingRoom!!)
    }
}

@Composable
private fun CustomMeetingBadge(room: MeetingRoom) {
    val scope = rememberCoroutineScope()
    val roomName by room.roomName.collectAsState()
    val meetingId by room.meetingId.collectAsState()
    val peers by room.remoteParticipants.collectAsState()

    Column {
        Text("In meeting: ${roomName ?: meetingId}")
        Text("Remote participants: ${peers.size}")
        Button(onClick = { scope.launch { room.disconnect() } }) {
            Text("Leave Meeting")
        }
    }
}

@Composable
private fun CustomCallOverlay(session: CallSession) {
    val scope = rememberCoroutineScope()
    val state by session.state.collectAsState()
    val caller by session.callerName.collectAsState()
    val isMicEnabled by session.isMicEnabled.collectAsState()
    val showGroup by session.shouldPresentGroupCallUi.collectAsState()
    val groupRoom by session.meetingRoom.collectAsState()

    Column {
        Text(
            text = when {
                state == MeetCallState.UPGRADING && showGroup -> "Switching to Group Call..."
                (state == MeetCallState.ESCALATED || groupRoom != null) && showGroup -> "Group Call"
                else -> caller ?: "Call"
            }
        )

        if (showGroup) {
            groupRoom?.let { room ->
                val peers by room.remoteParticipants.collectAsState()
                Text("Participants: ${peers.size} others")
            }
        }

        if (state == MeetCallState.RINGING) {
            Row {
                Button(onClick = { scope.launch { session.accept() } }) { Text("Answer") }
                Button(onClick = { scope.launch { session.reject() } }) { Text("Decline") }
            }
        } else {
            Row {
                Button(onClick = { scope.launch { session.setMicrophoneEnabled(!isMicEnabled) } }) {
                    Text(if (isMicEnabled) "Mute" else "Unmute")
                }
                Button(onClick = { scope.launch { session.hangup() } }) {
                    Text("End Call")
                }
            }
        }
    }
}
```

```java [Java (Reading State & Controlling via VBotClient)]
import com.vpmedia.sdkvbot.client.VBotClient;
import com.vpmedia.sdkvbot.meet.VBotPhoneMeet;
import vn.vbot.meet.core.call.CallSession;
import vn.vbot.meet.core.call.CallState;
import vn.vbot.meet.core.meeting.MeetingRoom;

if (VBotPhoneMeet.isSupported(client)) {
    VBotPhoneMeet meet = VBotPhoneMeet.from(client);
    CallSession activeCall = meet.getActiveCallSession();
    MeetingRoom activeRoom = meet.getActiveMeetingRoom();

    if (activeCall != null) {
        String title = activeCall.getCallerName().getValue();
        CallState callState = activeCall.getState().getValue();
        MeetingRoom groupRoom = activeCall.getMeetingRoom().getValue();
        boolean isGroupCall = (callState == CallState.ESCALATED || groupRoom != null)
                && activeCall.getShouldPresentGroupCallUi().getValue();
        // For non-suspend methods or synchronous controls from Java:
        // activeCall.setSpeakerEnabled(true);
        // client.setMuted(true);
        // client.endCall((res, err) -> { /* ... */ });
    } else if (activeRoom != null) {
        String meetingId = activeRoom.getMeetingId().getValue();
        // client.leaveMeeting((res, err) -> { /* ... */ });
    }
}
```

:::

## Related Documentation

- [SDK Installation](/en/v2-beta/android-sdk/installation) - Declare `VBotPhoneSDKAndroid-Meet:2.0.0` in Gradle
- [Calls](/en/v2-beta/android-sdk/calls) - APIs (`VBotClient` & `ClientListener`) for contact center, 1-on-1, and Group Calls
- [Online Meetings](/en/v2-beta/android-sdk/meetings) - APIs for `createMeeting`, `joinMeeting`, and `joinAsGuest`
- [Push Notifications](/en/v2-beta/android-sdk/push-notification) - Configure FCM to receive incoming calls when the built-in UI is disabled
- [Error Codes & Enums](/en/v2-beta/android-sdk/error-codes) - Full list of error codes and call session states
