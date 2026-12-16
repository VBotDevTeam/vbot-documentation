---
outline: deep
---

# Upgrade & Changelog

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. See the stable release history at [Android SDK (1.x) Changelog](/en/android-sdk/changelog).

This page documents developer-facing changes when integrating **Android SDK v2.0.0 Beta**.

## v2.0.0 (Beta)

### New Features

- **Voice Calling, 1-on-1 Video Calling & Group Calls:** Supports voice/video calls between accounts and inviting additional participants right inside an active call.
- **Online Meetings:** Supports creating meeting rooms (`createMeeting`), joining by room code (`joinMeeting`), and joining as a guest (`joinAsGuest`).
- **Built-in UI & Custom UI:** Provides built-in video call and meeting UI out of the box (supporting minimize and reopen via `openActiveCallUI`), or lets you disable the built-in UI (`useCustomUI`) to render your own custom screens ([Custom UI guide](/en/v2-beta/android-sdk/custom-ui)).
- **Push Notifications for 1-on-1 & Group Calls:** Adds `updatePushToken` and `handlePushNotification` to receive incoming call notifications for both contact center calls and 1-on-1 / Group Calls.
- **Artifact Options:** Adds the `VBotPhoneSDKAndroid-Meet` artifact (full video calling, Group Calls, and Online Meetings) alongside `VBotPhoneSDKAndroid-Public` (contact center voice only).

### Upgrading from `1.x`

- Several methods on `VBotClient` and `ClientListener` were renamed for clarity and consistency.
- `https://` is now required for `customBaseUrl` in release builds.

| `1.x` API | New `2.0.0` API |
| --- | --- |
| `connect(token, push, completion)` *(returned name in callback)* | `connect(token, tokenFirebase, completion)` *(read name via `userDisplayName()`)* |
| `suspend getHotlines()` | `getHotlines(completion)` / `getHotlinesAwait()` |
| `startOutgoingCall(...)` | `startCall(...)` / `startCallAwait(...)` |
| `declineIncomingCall(isBusy)` | `declineCall(isBusy, completion)` |
| `muteCall(true)` *(unmutes mic)* / `isCallMute()` | `setMuted(true)` *(mutes mic)* / `isMuted()` |
| `onOffSpeaker(enable)` | `setSpeakerEnabled(enabled)` |
| `callName()` / `isCall()` | `callerName()` / `hasActiveCall()` |
| `notificationCall(map)` | `handlePushNotification(data)` |
| `onCallEnded(reason)` | `onCallEnded(reason, endedBy)` |

::: tip Gradle Dependency for `2.0.0`

```groovy
// Contact center voice only
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0'

// Full contact center + voice/video calls, Group Calls & Online Meetings
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0'
```

:::

> See the release history for stable `1.x` versions at [Android SDK (1.x) Changelog](/en/android-sdk/changelog).
