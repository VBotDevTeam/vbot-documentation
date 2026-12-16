---
outline: deep
---

# API & Components Reference

> **Beta · Staging:** Applies to `@vbot-meet/core`, `@vbot-meet/ui`, and CDN bundle `0.1.1` on `environment: 'staging'`.

## 1. `VBotMeetClient` (`@vbot-meet/core`)

### Initialization & Environment

| Config Option (`VBotMeetClientConfig`) | Type | Description |
| --- | --- | --- |
| `environment` | `'production' \| 'staging' \| { custom: string }` | Choose `'staging'` (`https://meet-sandbox.vbot.vn`) for Beta |
| `baseUrl` | `string?` | Custom API URL overriding `environment` |
| `tokenProvider` | `() => Promise<string \| SdkSession>` | Function returning `accessToken` (and optionally `expiresAt` / `expiredAt` in Unix ms) |
| `session` / `token` | `SdkSession \| string?` | Initial session token (optional if `tokenProvider` is provided) |
| `refreshBufferMs` | `number?` | Time before expiration to refresh the token (default `60000` ms) |

### Built-in Methods & Modules

| Member | Description |
| --- | --- |
| `bootstrap(options?)` | Fetch organization-level SDK configuration |
| `createAndJoin(createOptions?, joinOptions?, roomOptions?)` | Create a new online meeting and join immediately (defaults to `'Cuộc họp mới'` when title is empty) |
| `join(meetingIdOrCode, options?, roomOptions?)` | Join an online meeting by ID or meeting code |
| `joinAsGuest(meetingCode, options, roomOptions?)` | Join an online meeting as a guest (`{ displayName }`, no login required) |
| `createCallManager(options?)` | Create an additional standalone `CallManager` instance if needed |
| `destroy()` | Close all active connections and release client resources |
| Public modules | `auth`, `callManager`, `meetings`, `calls`, `guest`, `chat`, `waitingRoom`, `recordings`, `captions`, `breakout` |

## 2. `CallManager` & `CallSession` (1-on-1 & Group Calls)

### Methods on `client.callManager`

| Method | Description |
| --- | --- |
| `connectSignaling({ waitForRegistered?: boolean })` | Connect the channel to receive and place calls |
| `disconnectSignaling()` | Disconnect the calling channel |
| `callUser({ userId?, externalUserId?, callerName?, video? })` | Place a 1-on-1 call (`Promise<CallSession>`) |
| `takeover(callId)` | Take over an active call currently running on another device |
| `getSession(callId)` | Retrieve the `CallSession` instance by `callId` |
| `registerPushSubscription(options?)` / `unregisterPushSubscription(options?)` | Subscribe or unsubscribe Web Push for incoming calls |
| `consumeLaunchCallAction(url?)` | Handle answer/decline actions when the page opens from a Web Push notification |
| `handlePushPayload(payload)` | Forward a push notification payload into `CallManager` for processing |

Events on `callManager.on(event, listener)`: `signalingStateChanged`, `registered`, `incomingCall`, `activeCallOnOtherDevice`, `sessionChanged`, `missedCall`, `callCancelled`, `inviteFailed`, `error`.

### Properties & Actions on `CallSession`

- **States (`session.state`):** `'idle'` · `'calling'` · `'ringing'` · `'connecting'` · `'connected'` · `'upgrading'` · `'escalated'` · `'ended'`
- **Answer / Reject / End:** `preaccept()`, `accept()`, `reject(reason?)`, `cancel()`, `hangup()`, `endForAll()`, `takeover()`
- **Invite to a Group Call:** `inviteParticipant(target)` (`{ userId?, externalUserId? }` or ID string)
- **Device Controls:** `setMicrophoneEnabled(enabled?)`, `setCameraEnabled(enabled?)`, `setScreenShareEnabled(enabled?)`, `switchMic(deviceId)`, `switchCamera(deviceId)`, `switchAudioOutput(deviceId)`, `switchSpeaker(deviceId)`
- **Events (`session.on`):** `stateChanged`, `modeChanged`, `ended`, `localStreamChanged`, `remoteStreamChanged`, `connectionQualityChanged`, `mediaStateChanged`, `devicesChanged`, `escalating`, `escalated`, `presentationChanged`, `inviteFailed`, `error`

## 3. `MeetingRoom` (Online Meetings)

- **Key properties:** `meeting`, `meetingId`, `roomName`, `identity`, `isGuest`, `isHost`, `isConnecting`, `isConnected`, `connectionState`, `localConnectionQuality`, `waitingRoomStatus`, `remoteParticipants`, `activeSpeakers`, `isMicEnabled`, `isCameraEnabled`, `isScreenSharing`, `captionLang`, `captionSegments`, `chatMessages`, `pendingKnocks`
- **Key actions:** `setMicrophoneEnabled(enabled, opts?)`, `setCameraEnabled(enabled, opts?)`, `switchCamera(deviceId?)`, `setScreenShareEnabled(enabled)`, `listDevices()`, `switchAudioInput(deviceId)`, `switchAudioOutput(deviceId)`, `muteParticipant(...)`, `removeParticipant(identity, ban?)`, `endMeeting()`, `listKnocks()`, `disconnect()`
- **Events (`room.on`):** `connectionStateChanged`, `connectionQualityChanged`, `connected`, `disconnected`, `waitingRoomStateChanged`, `participantConnected`, `participantDisconnected`, `participantsChanged`, `activeSpeakersChanged`, `chatMessage`, `captionSegment`, `captionsChanged`, `knockReceived`, `knocksChanged`, `mediaError`, `error`

## 4. Web Components (`@vbot-meet/ui`) & React (`@vbot-meet/ui/react`)

| Custom Element | React Wrapper | Key Properties / Props | DOM Events (`addEventListener`) |
| --- | --- | --- | --- |
| `<vbot-call-overlay>` | `VBotCallOverlay` | `.client`, `.manager`, `.session`, `.labels`, `speaker-device-id`, `show-invite-control`, `show-chat`, `show-captions`, `show-participants`, `show-waiting-room`, `is-host` | `vbot-accept`, `vbot-reject`, `vbot-hangup`, `vbot-escalated`, `vbot-invite`, `vbot-speaker-change`, `vbot-error` |
| `<vbot-prejoin>` | `VBotPreJoin` | `meeting-title`, `meeting-code`, `display-name`, `is-guest`, `allow-guest-toggle`, `mic-enabled`, `camera-enabled`, `waiting-room-state`, `is-joining`, `error-message`, `.labels` | `vbot-join`, `vbot-cancel-wait`, `vbot-error` |
| `<vbot-meet-room>` | `VBotMeetRoom` | `.room`, `.client`, `.labels`, `meeting-title`, `meeting-code`, `meeting-id`, `display-name`, `is-guest`, `auto-join`, `is-host`, `presentation`, `started-at`, `show-invite`, `show-pre-join`, `show-chat`, `show-captions`, `show-participants`, `show-waiting-room` | `vbot-leave`, `vbot-end`, `vbot-open-invite`, `vbot-speaker-change`, `vbot-participant-mute`, `vbot-participant-remove`, `vbot-knock-admit`, `vbot-knock-reject`, `vbot-chat-send`, `vbot-error` |
| `<vbot-video-tile>` | `VBotVideoTile` | `.videoTrack`, `.audioTrack`, `.stream`, `participant-name`, `identity`, `is-local`, `is-screen`, `is-muted`, `is-camera-off`, `is-speaking`, `suppress-audio`, `is-host`, `compact`, `speaker-device-id` | `vbot-speaker-change` |

## 5. Error Codes (`VBotMeetError`)

Every error thrown by `@vbot-meet/core` is an instance of `VBotMeetError` with `code`, `message`, `status?`, `waitingRoom?`, and `requiresAuth?` properties:

| Category | Error Codes (`error.code`) | Meaning |
| --- | --- | --- |
| **Auth & Permissions** | `AUTH_REQUIRED`, `TOKEN_EXPIRED`, `TOKEN_REFRESH_FAILED`, `UNAUTHORIZED`, `FORBIDDEN`, `SECRET_KEY_FORBIDDEN`, `DIRECTORY_DISABLED` | Missing or expired `accessToken`, insufficient permissions, or an invalid key embedded in client code |
| **Waiting Room** | `WAITING_ROOM_REQUIRED`, `WAITING_ROOM_REJECTED`, `WAITING_ROOM_TIMEOUT` | Host approval required, admission rejected, or waiting room approval timed out |
| **Media & Connection** | `MEDIA_ERROR`, `NETWORK_ERROR`, `SIGNALING_ERROR` | Failed to access microphone/camera, or network/connection interruption |
| **Business & Data** | `BAD_REQUEST`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INVALID_STATE`, `ABORTED`, `SERVER_ERROR`, `DECODING_ERROR`, `UNKNOWN_ERROR` | Invalid parameters, meeting/user not found, session conflict, aborted operation, or server error |
