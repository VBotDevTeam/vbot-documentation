---
outline: deep
---

# VBot SDK v2.0 Beta (Staging)

::: warning Beta Release — Staging Environment Only
The documentation in the **`/en/v2-beta/`** section applies to **SDK v2.0.0 Beta**. 1-on-1 voice/video calling, **Group Calls**, and **Online Meetings** are currently **available only on the Staging environment** and are **not yet enabled on Production**.

If your application is running on **Production (`1.x`)**, please use the stable documentation at:
- [Web SDK (1.x)](/en/web/web-sdk)
- [Android SDK (1.x)](/en/android-sdk/installation)
- [iOS SDK (1.x)](/en/ios-sdk/installation)
:::

## 1. Quick Start in 5 Minutes

To test contact center calling, 1-on-1 voice/video calls, **Group Calls**, or **Online Meetings** on Staging:

1. **Prepare your Staging organization:** Ensure your Staging account/organization has video calling and online meetings enabled. To test incoming calls in the background, upload your **FCM Service Account JSON** (Android), **VoIP cert + APNs `.p8`** (iOS), or configure **Allowed Origins** (Web).
2. **Provision user tokens:** Your backend fetches a session token for the user (or copy a test token from the Staging admin portal).
3. **Install & configure the Staging environment:** Point the SDK to the Staging environment as shown in Section 3 below.
4. **Connect & start a call / meeting:** Call `connect(...)` (Android/iOS) or provide `tokenProvider` (Web), then call `startCall(...)` or `createMeeting(...)` / `createAndJoin(...)`.

## 2. Backend-to-App Token Provisioning Flow

Client applications (Mobile or Web) **must not store admin security keys directly**; instead, they receive short-lived tokens issued by your backend:

- **Mobile (Android / iOS `2.0.0`):** Your backend calls the SDK Member Token API (`POST /api/sdk/tokenSdk` — see [Backend Provisioning](/en/web/backend-provisioning)), or during quick testing you can obtain an **SDK Token** directly from the VBot admin portal (`Group Settings → Members → Get SDK Token`), then pass it into `connect(...)`.
- **Web SDK Beta (`@vbot-meet/*`):** The browser configures a `tokenProvider` that calls an endpoint on your backend; your backend uses the organization's API key to call `POST /api/v1/sdk/token` on Staging and returns the short-lived `accessToken` to the client.

## 3. Staging Environment Configuration

| Platform | Staging Configuration Value | Staging API Server |
| --- | --- | --- |
| **Web Beta (`@vbot-meet/*`)** | `new VBotMeetClient({ environment: 'staging', tokenProvider })` | `https://meet-sandbox.vbot.vn` |
| **Android (`2.0.0`)** | `VBotConfig(environment = VBotEnvironment.STAGING)` | `https://open-api-staging.vbot.vn/v3.0/` |
| **iOS (`2.0.0`)** | `VBotConfig(environment: .staging)` | `https://open-api-staging.vbot.vn/v3.0` |

## 4. Choose Documentation by Platform

### Web SDK Beta (`@vbot-meet/*`)

- **CDN ES Module:** `vbot-meet-sdk.es.js` (embed directly in HTML, no bundler required)
- **npm packages:** `@vbot-meet/core`, `@vbot-meet/ui` (Web Components & `@vbot-meet/ui/react`)
- Start here: [Quick Start & CDN](/en/v2-beta/web-sdk/quick-start) · [npm Integration](/en/v2-beta/web-sdk/npm-integration) · [Push Notifications](/en/v2-beta/web-sdk/push-notifications) · [API Reference](/en/v2-beta/web-sdk/api-reference)

### Android SDK (`2.0.0`)

- **Contact center voice only:** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` (`minSdk 23+`)
- **Full Phone + Video, Group Calls & Online Meetings:** `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` (`minSdk 24+`)
- Start here: [Installation](/en/v2-beta/android-sdk/installation) · [Initialization & Connection](/en/v2-beta/android-sdk/initialization) · [Calls](/en/v2-beta/android-sdk/calls) · [Online Meetings](/en/v2-beta/android-sdk/meetings) · [Push Notifications](/en/v2-beta/android-sdk/push-notification) · [Custom UI](/en/v2-beta/android-sdk/custom-ui) · [Error Codes & Enums](/en/v2-beta/android-sdk/error-codes)

### iOS SDK (`2.0.0`)

- **Contact center voice only:** Product `VBotPhoneSDK` (SwiftPM) / `pod 'VBotPhoneSDK', '~> 2.0.0'` (CocoaPods)
- **Full Phone + Video, Group Calls & Online Meetings:** Product `VBotPhoneMeetSDK` (SwiftPM) / `pod 'VBotPhoneSDK/Meet', '~> 2.0.0'` (CocoaPods)
- Start here: [Installation](/en/v2-beta/ios-sdk/installation) · [Initialization & Connection](/en/v2-beta/ios-sdk/initialization) · [Calls](/en/v2-beta/ios-sdk/calls) · [Online Meetings](/en/v2-beta/ios-sdk/meetings) · [Push Notifications](/en/v2-beta/ios-sdk/push-notification) · [Custom UI](/en/v2-beta/ios-sdk/custom-ui) · [Error Codes & Enums](/en/v2-beta/ios-sdk/error-codes)
