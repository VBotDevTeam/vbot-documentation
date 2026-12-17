---
outline: deep
---

# Changelog

This page records changes to the VBot Android SDK. Please check back regularly to keep your integration up to date.

## v1.1.5

_Release date: October 27, 2026_

### New Features & Improvements

- Improved call handling and automatic call cleanup when the network connection is interrupted or changes.
- Added new call end reason codes to `VBotEndCallReason`: `userNotInGroup (2043)` and `doNotCall (2044)`.

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5'
```

:::

## v1.1.4

_Release date: September 15, 2026_

### New Features & Improvements

- Added support for the **16 KB page size** standard on Android 15+.

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.4'
```

:::

## v1.1.3

_Release date: September 11, 2026_

### New Features & Improvements

- Added new events to `VBotEndCallReason`.
- Improved network drop handling.

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.3'
```

:::

## v1.1.2

_Release date: August 3, 2026_

### New Features

- Added the `onCallEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)` callback providing both the reason and the party that ended the call. The legacy single-parameter callback remains backward compatible.
- Standardized the mapping of call end reasons and ending parties (for example: `busy` / `callee`, `callerCanceled` / `caller`, `connectionError` / `server`).
- Exposed public `key` and `description` properties on `VBotEndCallReason` and `VBotCallEndParty` for display and analytics.

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.2'
```

:::

## v1.1.1

_Release date: July 30, 2026_

### Updates

- **Renamed `EndCallReason` to `VBotEndCallReason`**, converting all 23 cases to camelCase to match the iOS SDK: `Normal` → `normaly`, `Busy` → `busy`, `Unknown` → `unknownError`, `TimeOut` → `timeOut`, etc. From this release onward, case names and numeric codes are identical to iOS so error-handling logic can be shared across both platforms.
- **Added `description` to `VBotEndCallReason`** - Human-readable sentence descriptions to use instead of `.name`.
- `onErrorCode(code, message)` and `VBotError.message` now return clear sentence-style error descriptions instead of constant names.
- Added factory methods `VBotError.from(reason)` and `VBotError.api(code, description)` to `VBotError`.

::: warning Upgrading from 1.1.0
Apps declaring `onCallEnded(reason: EndCallReason)` or matching legacy case names (`Normal`, `Busy`, `Unknown`...) must update to `VBotEndCallReason` and the corresponding camelCase names. If comparing numeric codes directly, note that `microphonePermissionDenied` changed from `999` to `9999`.
:::

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.1'
```

:::

## v1.1.0

_Release date: July 26, 2026_

### New Features

- **Self-contained packaging - Single-line integration without dependency conflicts:** Declare just **one line** for the SDK dependency with no extra transitive library setup required, avoiding version conflicts with your app.
- **Added `onCallEnded(reason: EndCallReason)` callback** returning the call end reason code, and **`onExternalCallId`** triggered on incoming calls.

### Updates

- **Switched repository to `raw.githubusercontent.com`** (static Maven, no credentials required), replacing `jitpack.io`.
- `disconnect()` now uses `VBotCompletion` instead of `onSuccess`/`onFailure`.
- `startOutgoingCall(hotline, phone, externalCallId, completion)` is now the official outbound call API; `startCall(...)`, `connect(token, push)` without completion, `disconnect(): Boolean`, and `isCall()` are marked `@Deprecated`.
- The app manages its own `FirebaseMessagingService` and forwards call payloads into `notificationCall(map)`, preventing conflicts when integrating alongside `firebase_messaging`.
- Consumer ProGuard/R8 rules are bundled automatically - Apps **no longer need** manual rules when minify is enabled.

::: warning Upgrading from 1.0.x
Remove all auxiliary dependencies and `exclude` rules no longer needed from legacy versions, and switch the repository from `jitpack.io` to `raw.githubusercontent.com`.
:::

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.0'
```

:::

## v1.0.12

_Release date: July 6, 2026_

### New Features

- **API Environment & Custom Base URL Support:** Added `VBotConfig` class and `VBotEnvironment` enum to configure the connection environment (`PRODUCTION`, `STAGING`, `SANDBOX`) or specify a custom API URL via `customBaseUrl` when calling `setup(config)`.

### Updates

- Upgraded dependency: `VBotPhoneSDKAndroid-Public:1.0.12`

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.0.12'
```

:::

## v1.0.11

_Release date: February 13, 2026_

### New Features

- `startOutgoingCall` now supports an optional `externalCallId` parameter, allowing you to pass an external call ID from your system for data correlation.

### Updates

- Upgraded dependency: `VBotPhoneSDKAndroid-Public:1.0.11`

::: tip Update dependency

```groovy
implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.0.11'
```

:::
