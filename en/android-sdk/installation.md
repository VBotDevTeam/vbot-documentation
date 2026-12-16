---
outline: deep
---

# Android SDK Installation

Guide to adding the **VBot Android SDK (`1.x` Production)** to your Android project via static Maven.

> If you need to integrate 1-on-1 voice/video calls, Group Calls, or online meetings (Beta on Staging), see [SDK v2.0 Beta](/en/v2-beta/overview).

## 1. Add the Maven Repository

Declare the repository in `settings.gradle` (or the root `build.gradle`). This public repository is served via `raw.githubusercontent.com` and requires no credentials:

```groovy
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/' }
    }
}
```

## 2. Add the Dependency to `app/build.gradle`

```groovy
dependencies {
    // Only a single line — all required dependencies are bundled inside the SDK.
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:1.1.5'
}
```

::: warning Upgrading from 1.0.x
Please **remove all** `rxjava` / `gson` / `retrofit` / `okhttp` / `reactive-streams` / `timber` dependency declarations that the legacy documentation required, along with any `exclude group: 'com.squareup.okio'` workarounds — they are no longer needed. Also switch the repository from `jitpack.io` to `raw.githubusercontent.com` as shown above.
:::

## 3. ProGuard / R8

The SDK bundles **consumer ProGuard rules**, so your app does not need any manual rule declarations even when minify or R8 is enabled.

## 4. Obtain an SDK Member Token

When connecting the SDK, your app must pass the member's `token` identifier. Depending on your integration stage, obtain the token in one of two ways:

- **Production partner integration:** Your backend calls the VBot server API to automatically provision tokens for each agent as described in [Backend Provisioning Guide](/en/web/backend-provisioning).
- **Quick testing from the admin portal:** Open the VBot admin portal → **Group Settings** → **Members** → **Get SDK Token** to copy a test token.

---

**Next steps:**
- [Initialization & Connection](/en/android-sdk/initialization) — Declare permissions, configure `VBotConfig`, and call `connect(...)`
- [Push Notifications](/en/android-sdk/push-notification) — Configure Firebase to receive incoming calls
