---
outline: deep
---

# Upgrade & Changelog

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. See the stable release history at [iOS SDK (1.x) Changelog](/en/ios-sdk/changelog).

This page documents developer-facing changes when integrating **iOS SDK v2.0.0 Beta**.

## v2.0.0 (Beta)

### New Features

- **Voice Calling, 1-on-1 Video Calling & Group Calls:** Supports voice/video calls between accounts and inviting additional participants right inside an active call.
- **Online Meetings:** Supports creating meeting rooms (`createMeeting`), joining by room code (`joinMeeting`), and joining as a guest (`joinAsGuest`).
- **Built-in UI & Custom UI:** Provides built-in video call and meeting UI out of the box (supporting minimize via `activeCallUiDismissed()` and reopen via `openActiveCallUI(from:)`), or lets you disable the built-in UI (`useCustomUI`) to design your own screens ([Custom UI guide](/en/v2-beta/ios-sdk/custom-ui)).
- **Push Notifications for 1-on-1 & Group Calls:** Supports receiving incoming call notifications for both contact center calls and 1-on-1 / Group Calls.
- **SwiftPM & CocoaPods Support:** Supports installation via the lightweight contact center voice package (`VBotPhoneSDK` / `'VBotPhoneSDK'`) or the full package (`VBotPhoneMeetSDK` / `'VBotPhoneSDK/Meet'`, requires iOS `14.0+`, with video/group/meeting features starting from iOS `15.0+`).

### Upgrading from `1.x`

- Supports both **Swift** and **Objective-C** with just `import VBotPhoneSDK`.
- `https://` is now required for `customBaseUrl` in release builds.
- Several methods on `VBotPhone.sharedInstance` and `VBotPhoneDelegate` were renamed for clarity and consistency:

| `1.x` API | New `2.0.0` API |
| --- | --- |
| `VBotConfig(supportPopupCall:...)` | `VBotConfig(includesCallsInRecents:iconTemplateImageData:environment:customBaseUrl:enableMeet:useCustomUI:)` |
| `startOutgoingCall(...)` | `startCall(...)` |
| `muteCall()` / `isCallMute()` | `setMuted(_:)` (`true` = mute mic) / `isMuted()` |
| `onOffSpeaker()` | `setSpeakerEnabled(_:)` / `isSpeakerOn()` |
| `returnToCallVCIfNeeded()` / `hideCallVCIfNeeded()` | `openActiveCallUI(from:)` |
| `showCallVC()`, `returnToCallVC()`, `hideCallVC()` | `activeCallUiDismissed()` & `openActiveCallUI(from:)` *(or `useCustomUI = true`)* |
| `callEnded(reason:)` | `callEnded(reason:endedBy:)` |

::: tip Installation Declaration for `2.0.0`

```swift
// Swift Package Manager (SwiftPM)
.package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
// Product: VBotPhoneSDK (voice only) or VBotPhoneMeetSDK (full)
```

```ruby
# CocoaPods
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

pod 'VBotPhoneSDK/Meet', '~> 2.0.0' # or pod 'VBotPhoneSDK', '~> 2.0.0' for voice only
```

:::

> See the release history for stable `1.x` versions at [iOS SDK (1.x) Changelog](/en/ios-sdk/changelog).
