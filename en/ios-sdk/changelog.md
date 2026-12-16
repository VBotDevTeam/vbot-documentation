---
outline: deep
---

# Changelog

This page records changes to the VBot iOS SDK. Please check back regularly to keep your integration up to date.

## v1.1.11

_Release date: October 7, 2026_

### Bug Fixes & Improvements

- Fixed the `VBotEndCallReason` return value to ensure the accurate call end reason is delivered.
- Fixed an issue where the iOS system call screen displayed an incorrect connected state before the call was actually answered.

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.11'
```

:::

## v1.1.10

_Release date: September 11, 2026_

### New Features & Improvements

- Added new events to `VBotEndCallReason`.
- Improved network drop handling.

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.10'
```

:::

## v1.1.9

_Release date: August 21, 2026_

### New Features & Improvements

- Fixed an issue when receiving Auto Call calls.

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.9'
```

:::

## v1.1.8

_Release date: August 3, 2026_

### New Features

- Added the `callEnded(reason: VBotEndCallReason, endedBy: VBotCallEndParty)` delegate method providing both the reason and the party that ended the call. The legacy `callEnded(reason:)` delegate remains backward compatible.
- Added public `key` and `description` properties on `VBotEndCallReason` and `VBotCallEndParty` for display and analytics.

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', :git => 'https://github.com/VBotDevTeam/VBotPhoneSDKiOS-Public.git', :tag => '1.1.8'
```

:::

## v1.1.7

_Release date: July 6, 2026_

### New Features

- **API Environment & Custom Base URL support:** Added the `VBotEnvironment` enum to `VBotConfig` to easily select connection environments (Production, Staging, Sandbox) or set a custom API URL via `customBaseUrl`.
- **Full Objective-C compatibility:** Added `@objc`/`@objcMembers` annotations and provided documentation for Objective-C projects.
- **New Delegate methods:** Added callback methods to support custom call UI (`showCallVC`, `returnToCallVC`, `hideCallVC`, `networkIsUnreachable`, `internetConnectionChanged`).

### Updates

- Dependency updated: `VBotPhoneSDKiOS-Public 1.1.7`

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', '1.1.7'
```

:::

## v1.1.6

_Release date: February 13, 2026_

### New Features

- **`externalCallId` support:** `startOutgoingCall` now accepts an optional `externalCallId` parameter, allowing you to pass a call identifier from an external system to correlate call history records.
- **New call identification delegate:** Added the `didReceiveExternalCallId` delegate method to identify calls via `externalCallId`.

### Updates

- Dependency updated: `VBotPhoneSDKiOS-Public 1.1.6`

::: tip Update Podfile

```ruby
pod 'VBotPhoneSDKiOS-Public', '1.1.6'
```

:::
