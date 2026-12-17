---
outline: deep
---

# Custom UI

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment (`iOS 15.0+` for video, Group Calls & Online Meetings). Disable the built-in screens to build your own UI with SwiftUI or UIKit.

Guide to disabling all built-in VBot SDK screens so your iOS app can render its own Custom UI, combining `VBotPhone.sharedInstance` for contact center calls and `VBotPhone.sharedInstance.customUI` for 1-on-1 calls, Group Calls, and Online Meetings.

::: info Version and System Requirements
This guide applies to `v2.0.0` (requires **iOS 15.0+** for video/group call and meeting Custom UI features). To enable 1-on-1 calls, Group Calls, and Online Meetings, install the Meet-enabled package (`VBotPhoneMeetSDK` via SwiftPM or `pod 'VBotPhoneSDK/Meet'` via CocoaPods).
:::

## 1. Importing the Right Modules for SwiftPM and CocoaPods

On iOS, always wrap `import VBotPhoneMeet` in `#if canImport(VBotPhoneMeet)` alongside `import VBotPhoneSDK`:

```swift
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet
#endif
```

- **SwiftPM (`VBotPhoneMeetSDK`):** When adding the `VBotPhoneMeetSDK` product, `import VBotPhoneMeet` automatically provides the Custom UI types (`CallSession`, `MeetingRoom`, `VBotMeetClient`, `CallSessionState`, `CallDirection`, `MeetingParticipantInfo`, etc.) - No additional module imports are needed.
- **CocoaPods (`pod 'VBotPhoneSDK/Meet'`):** Custom UI classes are directly available via `import VBotPhoneSDK`; the `#if canImport(VBotPhoneMeet)` guard is safely skipped without compilation errors.
- **Contact center voice only (`VBotPhoneSDK` without Meet):** Your app only uses `VBotPhone.sharedInstance` and `VBotPhoneDelegate`, without `customUI`.

## 2. API Separation in Custom UI Mode

When Custom UI is enabled, the SDK still handles audio/video connectivity, **VoIP Push** notifications, and **the iOS system call screen**, but **never presents any built-in library UI screen**:

| Business Flow | Primary Control & Observation APIs | Behavior in Custom UI Mode |
| --- | --- | --- |
| **Contact Center Calls (Hotline)** | `VBotPhone.sharedInstance` + `VBotPhoneDelegate` (`didReceiveIncomingCall`, `callStateChanged`) | **Does not create a `CallSession`.** Your app receives incoming calls (including VoIP Push and the system call screen) and controls them entirely through `VBotPhone.sharedInstance` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `sendDTMF`, `getDuration`, `callerName`). |
| **1-on-1 Calls / Group Calls** | `VBotPhone.sharedInstance.customUI` → `CallSession` (and `MeetingRoom` after transitioning to a Group Call) | Skips the SDK's built-in call screen, preserves VoIP Push / the system call screen, and emits `CallSession` via `onIncomingCallSession` / `onCallSessionChanged`. |
| **Online Meetings (Meeting)** | `VBotPhone.sharedInstance.customUI` → `MeetingRoom` | Skips the built-in PreJoin and meeting screens. If `createMeeting` is called with `showPreJoin: true` while UI is disabled, the SDK automatically skips PreJoin and returns `roomCode` immediately in the completion callback. |

::: tip Two-Way Synchronization Between `VBotPhone.sharedInstance` and `CallSession` / `MeetingRoom`
You can still invoke control methods on `VBotPhone.sharedInstance` (`answerCall`, `declineCall`, `endCall`, `setMuted`, `setSpeakerEnabled`, `leaveMeeting`, `endMeetingForAll`). The SDK automatically routes them to the active session, updates `CallSession` / `MeetingRoom`, and continues firing `VBotPhoneDelegate` callbacks.
:::

## 3. Enabling Custom UI Mode

### Enable Globally via `VBotConfig`

Set `useCustomUI: true` when calling `VBotPhone.sharedInstance.setup(with:)`:

```swift
let config = VBotConfig(
    includesCallsInRecents: false,
    iconTemplateImageData: nil,
    environment: .staging,
    customBaseUrl: nil,
    enableMeet: true,
    useCustomUI: true
)
VBotPhone.sharedInstance.setup(with: config)
```

### Enable Per Call or Meeting Session (`presentUI: false`)

If you only want to build custom UI for specific screens in your app, keep `useCustomUI: false` in `VBotConfig` and pass `presentUI: false` in `VBotCallOptions`, `VBotMeetingOptions`, or `VBotGuestOptions`:

```swift
// Place a 1-on-1 call without opening the SDK screen
VBotPhone.sharedInstance.startCall(
    options: VBotCallOptions(
        externalUserId: "ext_user_02",
        callerName: "Alex Nguyen",
        video: true,
        presentUI: false
    )
) { error in
    if let error {
        // Handle error
    }
}

// Create and join a meeting without opening the SDK PreJoin or default UI
VBotPhone.sharedInstance.createMeeting(
    options: VBotMeetingOptions(
        title: "Project Sync",
        showPreJoin: true, // Automatically skips PreJoin when presentUI = false
        presentUI: false
    )
) { roomCode, error in
    // roomCode is returned immediately
}
```

In Objective-C, set `presentUIOverride: @NO` on the corresponding options class.

## 4. Observing Sessions via `VBotPhone.sharedInstance.customUI`

`VBotPhone.sharedInstance.customUI` returns a `VBotPhoneCustomUI` object (requires `@available(iOS 15.0, *)`):

| Member (`VBotPhoneCustomUI`) | Type | Description |
| --- | --- | --- |
| `activeCallSession` | `CallSession?` | Currently active 1-on-1 call / Group Call session (thread-safe). |
| `activeMeetingRoom` | `MeetingRoom?` | Currently active standalone **Meeting Room** session (thread-safe; applies only to `createMeeting`, `joinMeeting`, `joinAsGuest`). For a **Group Call** upgraded from a 1-on-1 call, use `callSession.meetingRoom`. |
| `meetClient` | `VBotMeetClient?` | Session-level call/meeting client (returns `nil` when not connected). |
| `onCallSessionChanged` | `((CallSession?) -> Void)?` | Callback invoked on the **Main thread** when a call session starts, changes, or ends (`nil`). |
| `onMeetingRoomChanged` | `((MeetingRoom?) -> Void)?` | Callback invoked on the **Main thread** when joining, switching, or leaving a standalone **Meeting Room** (`nil` when ended; does not fire for **Group Calls**). |
| `onIncomingCallSession` | `((CallSession) -> Void)?` | Callback invoked on the **Main thread** when an incoming 1-on-1 call or Group Call invitation arrives in `.ringing` state. |

::: info Callback Lifecycle & `@MainActor`
1. **Persists across sign-in/disconnect cycles:** Closures assigned to `onCallSessionChanged`, `onMeetingRoomChanged`, and `onIncomingCallSession` **remain intact across subsequent `disconnect()` and `setup(with:)` calls** - When disconnecting, the SDK only clears active session references (`activeCallSession`, `activeMeetingRoom`, `meetClient`). You can assign these callbacks once at app startup.
2. **Mark as `@MainActor`:** Both `CallSession` and `MeetingRoom` are `@MainActor final class ...: ObservableObject`. Annotate your app's Custom UI coordinator class with `@available(iOS 15.0, *)` and `@MainActor`.
:::

## 5. `CallSession` Reference (1-on-1 Calls & Group Calls)

`CallSession` (`@available(iOS 15.0, *) @MainActor final class CallSession: ObservableObject, Identifiable`) exposes `@Published` properties for direct binding with SwiftUI or Combine.

### Call Session State Lifecycle (`CallSessionState`)

```text
.idle ──▶ .calling (outgoing) ──▶ .connecting ──▶ .connected ──▶ .ended
 │                                                ▲
 └──▶ .ringing (incoming) ────────────────────────┘

  When inviting participants during a 1-on-1 call:
  .connected ──▶ .upgrading ("Switching to Group Call...") ──▶ .escalated ──▶ .ended
```

### Public & `@Published` Properties

| Member | Type | Meaning |
| --- | --- | --- |
| `id` | `String` | Stable identifier (`Identifiable`), readable without actor isolation (`nonisolated`). |
| `direction` | `CallDirection` | Call direction (`.incoming`, `.outgoing`). |
| `callId` | `@Published String` | System call identifier. |
| `state` | `@Published CallSessionState` | Session state: `.idle`, `.calling`, `.ringing`, `.connecting`, `.connected`, `.upgrading`, `.escalated`, `.ended`. |
| `callerName` | `@Published String?` | Display name of the caller / remote party. |
| `peerUserId` | `@Published String?` | Remote party's VBot member ID (if available). |
| `fromExternalUserId`, `toExternalUserId` | `@Published String?` | External IDs for both ends of the call. |
| `video` | `@Published Bool` | `true` for a video call. |
| `roomName`, `meetingId` | `@Published String?` | Group Call session code/ID after upgrading (from `.upgrading` onward). |
| `connectionQuality` | `@Published VBotConnectionQuality` | Connection quality (`.excellent`, `.good`, `.poor`, `.lost`, `.unknown`). |
| `isMicEnabled` | `@Published Bool` | Local microphone enabled state. |
| `isCameraEnabled` | `@Published Bool` | Local camera enabled state. |
| `isFrontCamera` | `@Published Bool` | `true` if using the front camera. |
| `isSpeakerEnabled` | `@Published Bool` | `true` if audio is routed to the speakerphone. |
| `isScreenShareEnabled` | `@Published Bool` | Screen sharing state (available only after transitioning to a Group Call). |
| `shouldPresentGroupCallUi` | `@Published Bool` | Defaults to `true` when displaying Group Call UI (`false` only while still in 1-on-1 mode). Always check together with `state == .escalated` (or `meetingRoom != nil`) when showing the **Group Call** UI, and with `state == .upgrading` when showing `"Switching to Group Call..."`. |
| `meetingRoom` | `@Published MeetingRoom?` | Non-`null`/`nil` once transitioned to a Group Call so you can read `remoteParticipants` and perform group operations. |
| `callStartedAt` | `@Published Date?` | Connection start timestamp for calculating call duration. |
| `error` | `@Published VBotMeetError?` | Most recent call session error (if any). |

### Control Methods

| Method | Description |
| --- | --- |
| `accept() async throws` | Accepts an incoming call (or Group Call invitation). |
| `reject(reason: String? = nil) async` | Rejects an incoming call. |
| `cancel()` | Cancels an outgoing call before the remote party answers. |
| `hangup() async` | Leaves or ends the current call. |
| `endForAll() async` | Ends the call for all participants. |
| `setMicrophoneEnabled(_ enabled: Bool? = nil) async -> Bool` | Enables/disables the microphone (pass `nil` to toggle) and returns the new state. |
| `setCameraEnabled(_ enabled: Bool? = nil) async -> Bool` | Enables/disables the camera (pass `nil` to toggle) and returns the new state. |
| `switchCamera() async throws` | Switches between front and rear cameras. |
| `setSpeakerEnabled(_ enabled: Bool? = nil) -> Bool` | Enables/disables the speakerphone (pass `nil` to toggle). |
| `setScreenShareEnabled(_ enabled: Bool) async throws -> Bool` | Enables/disables screen sharing (applies only after transitioning to a Group Call). |
| `inviteParticipant(userId: String? = nil, externalUserId: String? = nil) throws` | Invites another participant into the active call (automatically transitions to a **Group Call**). |
| `addObserver(_ handler: @escaping (CallSessionEvent) -> Void) -> UUID` / `removeObserver(_ id: UUID)` | Registers and removes a `CallSessionEvent` observer. |

::: info Handling Invites During a 1-on-1 Call
When you are in a 1-on-1 call and invite another participant via `inviteParticipant(...)`, `state` transitions through `.upgrading` → `.escalated`, `shouldPresentGroupCallUi` becomes `true`, and `meetingRoom` is populated. Your custom UI must keep **Group Call** terminology consistent (`"Group Call"`, `"Switching to Group Call..."`, `"In call"`, `"Leave Call"`, `"End Call"`) and must not display meeting room terminology in this flow.
:::

## 6. `MeetingRoom` Reference (Online Meetings & Group Call Participants)

`MeetingRoom` (`@available(iOS 15.0, *) @MainActor final class MeetingRoom: ObservableObject`) manages an Online Meeting or the upgraded session after a 1-on-1 call transitions to a **Group Call** (`callSession.meetingRoom`).

### Public & `@Published` Properties

| Member | Type | Meaning |
| --- | --- | --- |
| `meetingId`, `roomName` | `@Published String`, `@Published String?` | Meeting identifier and room code/name. |
| `meeting` | `@Published Meeting?` | Detailed metadata of the current meeting session. |
| `identity`, `displayName` | `@Published String?` | Local participant's identity and display name in the session. |
| `isConnected` | `@Published Bool` | Whether the session connection has completed. |
| `isGuest`, `isHost` | `@Published Bool` | Distinguishes guest participants from the meeting host. |
| `isChatMuted` | `@Published Bool` | Whether in-session chat is currently locked/muted. |
| `waitingRoomStatus` | `@Published WaitingRoomStatus` | Waiting room status (`.idle`, `.knocking`, `.admitted`, `.rejected`, `.timeout`, `.cancelled`, `.error`). |
| `remoteParticipants` | `@Published [MeetingParticipantInfo]` | List of remote participants (`id`, `identity`, `name`, `isLocal`, `isSpeaking`, `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`). |
| `activeSpeakers` | `@Published [MeetingParticipantInfo]` | List of currently speaking participants. |
| `localConnectionQuality` | `@Published VBotConnectionQuality` | Local connection quality. |
| `isMicEnabled`, `isCameraEnabled`, `isScreenShareEnabled`, `isSpeakerEnabled` | `@Published Bool` | Local microphone, camera, screen share, and speakerphone states. |
| `captionLang`, `captionSegments` | `@Published String`, `@Published [RawCaptionSegment]` | Selected caption language and real-time caption segments. |
| `pendingKnocks` | `@Published [KnockRequest]` | List of waiting room admission requests pending host approval. |
| `chat`, `captions` | `MeetingChatFacade`, `MeetingCaptionsFacade` | API facades for in-session chat messages and captions. |

### Control Methods

| Method | Description |
| --- | --- |
| `setMicrophoneEnabled(_ enabled: Bool) async throws` | Enables/disables the local microphone. |
| `setCameraEnabled(_ enabled: Bool) async throws` | Enables/disables the local camera. |
| `switchCamera() async throws` | Switches between front and rear cameras. |
| `setScreenShareEnabled(_ enabled: Bool) async throws` | Enables/disables screen sharing. |
| `availableAudioDevices() -> [MeetingAudioDevice]` / `selectedAudioDevice() -> MeetingAudioDevice?` | Lists available audio output devices and returns the currently selected device. |
| `selectAudioDevice(_ device: MeetingAudioDevice)` / `setSpeakerEnabled(_ enabled: Bool)` | Switches the audio output device or enables/disables the speakerphone. |
| `muteParticipant(identity: String, trackSid: String? = nil, kind: MuteTrackKind? = nil) async throws -> MuteParticipantResponse` | Mutes another participant's microphone/camera (host only). |
| `removeParticipant(identity: String, ban: Bool = false) async throws -> RemoveParticipantResponse` | Removes a participant from the session (`ban: true` prevents rejoining). |
| `listKnocks() async throws -> [KnockRequest]` / `admitKnock(_ knockId: String) async throws -> KnockActionResponse` / `rejectKnock(_ knockId: String) async throws -> KnockActionResponse` | Lists, admits, or rejects users waiting in the waiting room. |
| `watchHostKnocks(pollInterval: TimeInterval = 5.0) -> @Sendable () -> Void` | Automatically polls waiting room requests (returns a cancellation closure). |
| `switchCaptionLanguage(_ lang: String) async` / `getVisibleCaptions(lang: String? = nil) -> [RawCaptionSegment]` | Switches caption language and retrieves currently visible caption lines. |
| `disconnect() async` | Leaves the current session (or use `VBotPhone.sharedInstance.leaveMeeting()`). |
| `endMeeting() async throws -> MessageResponse` | Ends the session for everyone (or use `VBotPhone.sharedInstance.endMeetingForAll()`). |
| `addObserver(_ handler: @escaping (MeetingRoomEvent) -> Void) -> UUID` / `removeObserver(_ id: UUID)` | Registers and removes a `MeetingRoomEvent` observer. |

## 7. SwiftUI Coordinator Example (`@MainActor`)

```swift
import SwiftUI
import VBotPhoneSDK
#if canImport(VBotPhoneMeet)
import VBotPhoneMeet
#endif

@available(iOS 15.0, *)
@MainActor
final class VBotCustomUICoordinator: ObservableObject {
    @Published var callSession: CallSession?
    @Published var meetingRoom: MeetingRoom?
    @Published var ringingIncomingSession: CallSession?

    init() {
        let customUI = VBotPhone.sharedInstance.customUI
        self.callSession = customUI.activeCallSession
        self.meetingRoom = customUI.activeMeetingRoom

        // These callbacks remain active across multiple disconnect() and setup(with:) calls
        customUI.onCallSessionChanged = { [weak self] session in
            self?.callSession = session
            if session == nil || session?.state != .ringing {
                self?.ringingIncomingSession = nil
            }
        }

        customUI.onIncomingCallSession = { [weak self] session in
            self?.ringingIncomingSession = session
        }

        customUI.onMeetingRoomChanged = { [weak self] room in
            self?.meetingRoom = room
        }
    }
}

@available(iOS 15.0, *)
struct CustomCallView: View {
    @ObservedObject var session: CallSession

    var body: some View {
        VStack(spacing: 16) {
            Text(titleText)
                .font(.headline)

            if let groupRoom = session.meetingRoom, session.shouldPresentGroupCallUi {
                CustomGroupParticipantsLabel(groupRoom: groupRoom)
            }

            if session.state == .ringing {
                HStack(spacing: 16) {
                    Button("Answer") {
                        Task { try? await session.accept() }
                    }
                    Button("Decline", role: .destructive) {
                        Task { await session.reject() }
                    }
                }
            } else {
                HStack(spacing: 16) {
                    Button(session.isMicEnabled ? "Mute" : "Unmute") {
                        Task { _ = await session.setMicrophoneEnabled(!session.isMicEnabled) }
                    }
                    Button("End Call", role: .destructive) {
                        Task { await session.hangup() }
                    }
                }
            }
        }
        .padding()
    }

    private var titleText: String {
        if session.state == .upgrading && session.shouldPresentGroupCallUi {
            return "Switching to Group Call..."
        }
        if (session.state == .escalated || session.meetingRoom != nil) && session.shouldPresentGroupCallUi {
            return "Group Call"
        }
        return session.callerName ?? "Call"
    }
}

@available(iOS 15.0, *)
private struct CustomGroupParticipantsLabel: View {
    @ObservedObject var groupRoom: MeetingRoom

    var body: some View {
        Text("Participants: \(groupRoom.remoteParticipants.count) others")
            .font(.subheadline)
    }
}
```

## Related Documentation

- [SDK Installation](/en/v2-beta/ios-sdk/installation) - Install `VBotPhoneMeetSDK` (SwiftPM) or `VBotPhoneSDK/Meet` (CocoaPods)
- [Calls](/en/v2-beta/ios-sdk/calls) - APIs (`VBotPhone.sharedInstance` & `VBotPhoneDelegate`) for contact center, 1-on-1, and Group Calls
- [Online Meetings](/en/v2-beta/ios-sdk/meetings) - APIs for `createMeeting`, `joinMeeting`, and `joinAsGuest`
- [Push Notifications](/en/v2-beta/ios-sdk/push-notification) - Configure VoIP Push and APNs for incoming calls when built-in UI is disabled
- [Error Codes & Enums](/en/v2-beta/ios-sdk/error-codes) - Full list of error codes and call session states
