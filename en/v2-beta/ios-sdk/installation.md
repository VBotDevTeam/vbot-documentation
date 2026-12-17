---
outline: deep
---

# SDK Installation

> **Beta · Staging:** Applies to iOS SDK `2.0.0` on the `VBotEnvironment.staging` environment. See the stable release at [iOS SDK (1.x)](/en/ios-sdk/installation).

Starting from version **2.0.0**, the VBot iOS SDK supports both **Swift Package Manager (SwiftPM)** and **CocoaPods** with two independent integration options: a lightweight package for contact center voice calls only, or the full package covering contact center voice calls alongside 1-on-1 voice/video calls, **Group Calls**, and **Online Meetings**.

## 1. System Requirements

- **iOS:** `14.0+` (1-on-1 voice/video calls, **Group Calls**, and **Online Meetings** are enabled starting from **`iOS 15.0+`**)
- **Xcode:** `16.0+`
- **Swift:** `5.9 / 6.0` (full support for both **Swift** and **Objective-C**)

## 2. Comparing Installation Modes

| Integration Needs | SwiftPM (Product) | CocoaPods (Subspec) | OS Support | Notes |
| --- | --- | --- | --- | --- |
| **Lightweight: Basic Contact Center Voice** | `VBotPhoneSDK` | `pod 'VBotPhoneSDK', '~> 2.0.0'` *(or `'VBotPhoneSDK/SIP'`)* | iOS 14.0+ | Lightweight; excludes video and meeting UI dependencies |
| **Full: Voice + Video, Group Calls & Online Meetings** | `VBotPhoneMeetSDK` | `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'` | iOS 14.0+ *(video/group/meeting features require iOS 15.0+)* | Includes 1-on-1 voice/video calls, Group Calls, Online Meetings, and built-in call UI |

::: tip Single `import VBotPhoneSDK` Statement for Standard Integration
- For all standard integration flows (including contact center calls, 1-on-1 voice/video calls, Group Calls, and Online Meetings via `VBotPhone.sharedInstance` and `VBotPhoneDelegate`), your app **only needs `import VBotPhoneSDK`** in Swift (or `@import VBotPhoneSDK;` / `#import <VBotPhoneSDK/VBotPhoneSDK-Swift.h>` in Objective-C), regardless of whether you select `VBotPhoneSDK` or `VBotPhoneMeetSDK` in SwiftPM, or `'VBotPhoneSDK'` / `'VBotPhoneSDK/Meet'` in CocoaPods.
- If you install the lightweight package (`VBotPhoneSDK` or `'VBotPhoneSDK/SIP'`) and invoke 1-on-1 video call, Group Call, or Online Meeting APIs, the SDK returns `NSError(domain: "VBot", code: 2045, ...)` (`VBotEndCallReason.featureUnavailable`).
- If you need to build your own call and meeting screens completely from scratch (**Custom UI**), see [Custom UI](/en/v2-beta/ios-sdk/custom-ui).
:::

## 3. Installing v2.0.0

### Swift Package Manager (Xcode / `Package.swift`)

Add the repository in Xcode (**File > Add Package Dependencies...**) or declare it in `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/VBotDevTeam/VBotPhone-iOS-Public.git", from: "2.0.0")
]
```

Select the right product for your app target:

- Contact center voice calls only: **`VBotPhoneSDK`**
- Full contact center voice + 1-on-1 voice/video calls, Group Calls & Online Meetings: **`VBotPhoneMeetSDK`**

### CocoaPods

::: code-group

```ruby [Full Phone + Video & Meetings]
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

platform :ios, '14.0'

target 'YourApp' do
  use_frameworks!
  pod 'VBotPhoneSDK/Meet', '~> 2.0.0'
end
```

```ruby [Contact Center Voice Only]
source 'https://github.com/VBotDevTeam/PodSpecs.git'
source 'https://cdn.cocoapods.org/'

platform :ios, '14.0'

target 'YourApp' do
  use_frameworks!
  pod 'VBotPhoneSDK', '~> 2.0.0'
end
```

:::

Then run:

```bash
pod install --repo-update
```

::: tip Manual Integration Notes & Session Lifecycle
- **Manual integration (`VBotPhoneSDK.xcframework` - Contact center voice only):** SwiftPM and CocoaPods link system frameworks automatically; if you embed `.xcframework` manually, also link **`Security.framework`**.
- **Session behavior on app reinstall:** When a user uninstalls and reinstalls the app, the previous login session is automatically cleared; the app must call `connect(token:pushkitToken:completion:)` again.
:::

::: warning Upgrading from `1.x`
Version `2.0.0` renames several control methods on `VBotPhone.sharedInstance` and `VBotPhoneDelegate` (breaking backward compatibility with some `1.x` methods). Please review the API migration mapping table in the [Changelog](/en/v2-beta/ios-sdk/changelog).
:::

## 4. Obtaining a Member Token

- **Partner app integration:** Have your backend call the VBot server API to issue a member token for each user as described in [Backend Provisioning](/en/web/backend-provisioning).
- **Quick testing on Staging:** Open the VBot admin portal → <span class="highlight-text">Group Settings</span> → <span class="highlight-text">Members</span> → <span class="highlight-text">Get SDK Token</span> to copy the token string passed into `connect(token:pushkitToken:completion:)`.

![sdk2](/iOSSDK/sdk2.png)

![sdk3](/iOSSDK/sdk3.png)

## Next Steps

- [Initialization & Connection](/en/v2-beta/ios-sdk/initialization) - Configure Xcode, `Info.plist`, `VBotConfig`, and connect an account
- [Push Notifications](/en/v2-beta/ios-sdk/push-notification) - Configure VoIP Push and APNs to receive incoming calls
