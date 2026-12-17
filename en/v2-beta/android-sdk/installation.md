---
outline: deep
---

# SDK Installation

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. See the stable release at [Android SDK (1.x)](/en/android-sdk/installation).

Starting from version **2.0.0**, the VBot Android SDK provides 2 standalone artifacts so you can optimize app size if you only need contact center voice calling, or integrate the full suite with contact center voice calling plus 1-on-1 voice/video calls, **Group Calls**, and **Online Meetings**.

## 1. Artifact Comparison

| Integration Scope | Maven Coordinates | `minSdk` | `compileSdk` | Notes |
| --- | --- | --- | --- | --- |
| **Contact center voice only** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0` | `23` | `34` | Lightweight, Kotlin 1.9+ compatible, no video/meeting UI libraries included, no `kotlinx-coroutines` dependency |
| **Full Phone + Voice/Video Calls, Group Calls & Online Meetings** | `com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0` | `24` | `35` | Automatically includes `VBotPhoneSDKAndroid-Public:2.0.0` along with built-in call and meeting UI screens |

## 2. Add Maven Repositories

Add the repositories in `settings.gradle.kts` (or `settings.gradle` / root `build.gradle`). The static Maven repositories do not require credentials:

::: code-group

```kotlin [settings.gradle.kts]
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven(url = "https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/")

        // Required to add the 2 repositories below when using VBotPhoneSDKAndroid-Meet:
        maven(url = "https://raw.githubusercontent.com/VBotDevTeam/VBotMeetSDKAndroid-Public/main/")
        maven(url = "https://jitpack.io")
    }
}
```

```groovy [settings.gradle]
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotPhoneSDKAndroid-Public/main/' }

        // Required to add the 2 repositories below when using VBotPhoneSDKAndroid-Meet:
        maven { url 'https://raw.githubusercontent.com/VBotDevTeam/VBotMeetSDKAndroid-Public/main/' }
        maven { url 'https://jitpack.io' }
    }
}
```

:::

## 3. Add the SDK to `app/build.gradle(.kts)`

All required dependencies are bundled inside the SDK. You only need to declare **a single line** for the option you want - No extra helper libraries or `exclude` rules are needed.

::: code-group

```kotlin [app/build.gradle.kts]
dependencies {
    // Option A: Contact center voice only (minSdk 23+)
    implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0")

    // OR Option B: Full contact center + voice/video calls, Group Calls & Online Meetings (minSdk 24+)
    // (Automatically includes VBotPhoneSDKAndroid-Public:2.0.0 - Do not declare both lines)
    implementation("com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0")
}
```

```groovy [app/build.gradle]
dependencies {
    // Option A: Contact center voice only (minSdk 23+)
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Public:2.0.0'

    // OR Option B: Full contact center + voice/video calls, Group Calls & Online Meetings (minSdk 24+)
    // (Automatically includes VBotPhoneSDKAndroid-Public:2.0.0 - Do not declare both lines)
    implementation 'com.github.VBotDevTeam:VBotPhoneSDKAndroid-Meet:2.0.0'
}
```

:::

::: tip Configuration Requirements for `VBotPhoneSDKAndroid-Meet:2.0.0`
- Requires `minSdk >= 24`, `compileSdk >= 35`, and Java 17 (`sourceCompatibility` / `targetCompatibility = JavaVersion.VERSION_17`).
- Fully supports both **Kotlin** and **plain Java**, as well as apps using XML/ViewBinding (enabling the Jetpack Compose compiler plugin is not required).
- If your app only installs `VBotPhoneSDKAndroid-Public:2.0.0` and calls video, group call, or meeting methods (`startCall(context, options)`, `createMeeting`, `joinMeeting`, `joinAsGuest`, `leaveMeeting`, `endMeetingForAll`), the SDK returns `VBotEndCallReason.featureUnavailable` (`2045`).
:::

::: warning Upgrading from `1.x`
- Version `2.0.0` renames several control methods on `VBotClient` and `ClientListener` (not backward-compatible with certain `1.x` methods). Please review the full API replacement table in the [Changelog](/en/v2-beta/android-sdk/changelog).
- If upgrading from `1.0.x`, **remove all** legacy third-party dependency declarations and any manual `exclude` workarounds that are no longer needed, and switch the repository URL to `raw.githubusercontent.com` as shown above.
:::

## 4. ProGuard / R8

Both `VBotPhoneSDKAndroid-Public:2.0.0` and `VBotPhoneSDKAndroid-Meet:2.0.0` bundle **consumer ProGuard rules** (`consumer-rules.pro`) inside their AARs. When enabling `minifyEnabled true` and `shrinkResources true` for release builds, integrating apps (including plain Java apps without Compose) **do not** need to declare additional manual ProGuard rules for the SDK.

## 5. Resolving Auto Backup Conflicts (Manifest Merger)

`VBotPhoneSDKAndroid-Public` already configures exclusion rules to prevent the session data file (`PREFS_NAME.xml`) from being backed up by Google Auto Backup and Device Transfer.

If your application already declares its own `android:fullBackupContent` or `android:dataExtractionRules` in `AndroidManifest.xml`, Android Manifest Merger will report an attribute conflict unless you add `tools:replace`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <application
        android:fullBackupContent="@xml/app_backup_rules"
        android:dataExtractionRules="@xml/app_data_extraction_rules"
        tools:replace="android:fullBackupContent,android:dataExtractionRules">
        ...
    </application>
</manifest>
```

When using your app's own backup XML files, remember to include the exclusion rule for `PREFS_NAME.xml` so that session tokens and login state are not backed up off the device:

```xml
<!-- res/xml/app_backup_rules.xml (Android 11 and below) -->
<full-backup-content>
    <exclude domain="sharedpref" path="PREFS_NAME.xml" />
</full-backup-content>

<!-- res/xml/app_data_extraction_rules.xml (Android 12+) -->
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="PREFS_NAME.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="PREFS_NAME.xml" />
    </device-transfer>
</data-extraction-rules>
```

## Next Steps

- [Initialization & Connection](/en/v2-beta/android-sdk/initialization) - Declare Android permissions and connect an account using `VBotClient`
- [Push Notifications](/en/v2-beta/android-sdk/push-notification) - Configure FCM to receive incoming calls
