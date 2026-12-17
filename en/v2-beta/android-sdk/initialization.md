---
outline: deep
---

# Initialization & Connection

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. See the stable release at [Android SDK (1.x)](/en/android-sdk/initialization).

Guide to configuring permissions, initializing `VBotClient`, connecting an account, fetching the hotline list, and disconnecting in your Android app.

## Permissions

The SDK already declares required permissions in its library manifest (`INTERNET`, `ACCESS_NETWORK_STATE`, `DISABLE_KEYGUARD`, `POST_NOTIFICATIONS`, `USE_FULL_SCREEN_INTENT`). `BLUETOOTH_CONNECT` is bundled in `VBotPhoneSDKAndroid-Meet`; if you only use `VBotPhoneSDKAndroid-Public` and need Bluetooth headset support on Android 12+, declare `BLUETOOTH_CONNECT` in your app's manifest as well.

**Your app MUST declare** the following in `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<!-- Declare CAMERA as well when using video calls / Group Calls / Online Meetings -->
<uses-permission android:name="android.permission.CAMERA" />
```

Request **runtime permissions** before placing a call or joining a meeting (`RECORD_AUDIO` is required for voice calls; add `CAMERA` for video calls/meetings, `BLUETOOTH_CONNECT` on Android 12+, and `POST_NOTIFICATIONS` on Android 13+):

```kotlin
private val permissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { result ->
    val micGranted = result[Manifest.permission.RECORD_AUDIO] == true
    // micGranted == false -> block the call flow and guide the user to enable it in Settings
}

private fun requestCallPermissions(includeVideoAndBluetooth: Boolean = true) {
    val needed = mutableListOf(Manifest.permission.RECORD_AUDIO)
    if (includeVideoAndBluetooth) {
        needed.add(Manifest.permission.CAMERA)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            needed.add(Manifest.permission.BLUETOOTH_CONNECT)
        }
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        needed.add(Manifest.permission.POST_NOTIFICATIONS)
    }
    permissionLauncher.launch(needed.toTypedArray())
}
```

## Initialization & Configuration (`VBotConfig`)

`VBotClient.setup(config)` automatically persists the configuration locally so that the environment and UI mode are preserved even when the app is woken up from a terminated state by a push notification.

### `VBotConfig` Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `environment` | `VBotEnvironment` | `VBotEnvironment.PRODUCTION` | API connection environment (`PRODUCTION`, `STAGING`, `SANDBOX`) |
| `customBaseUrl` | `String?` | `null` | Custom API URL (overrides `environment`) |
| `enableMeet` | `Boolean` | `true` | Automatically enables 1-on-1 voice/video calls, Group Calls, and Online Meetings when supported by the project |
| `useCustomUI` | `Boolean` | `false` | `false`: the SDK automatically opens its built-in screens for contact center calls, 1-on-1/Group Calls, and Online Meetings; `true`: disables all built-in SDK UI screens so your app can render its own UI |

::: warning `https://` Requirement for `customBaseUrl`
In `Release` builds, `customBaseUrl` **must use the `https://` scheme** (`http://` is rejected; `http://localhost` and `http://127.0.0.1` are only allowed in `Debug` builds for local testing). If the value is invalid, the SDK ignores it and falls back to the default URL of `environment`.
:::

| `VBotEnvironment` Value | API URL |
| --- | --- |
| `PRODUCTION` _(default)_ | `https://open-api-h01.vbot.vn/v3.0/` |
| `STAGING` _(recommended for Beta)_ | `https://open-api-staging.vbot.vn/v3.0/` |
| `SANDBOX` | `https://apivbottest.vpmedia.vn/open-api-v3` |

## Connecting an Account (`connect` / `connectAwait`)

When `connect(token, tokenFirebase)` succeeds, if your VBot project has voice/video calling, Group Calls, and Online Meetings enabled and `enableMeet = true` (default), the SDK automatically activates these capabilities without requiring a separate sign-in step.

- **token**: Member identifier token *(required, non-empty)* - Issued by your backend via API ([Backend Provisioning](/en/web/backend-provisioning)), or copied directly from the admin portal (**Group Settings → Members → Get SDK Token**) for Staging testing.
- **tokenFirebase**: Device FCM push token used to receive incoming call notifications *(required, non-empty)*.

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
val config = VBotConfig(
    environment = VBotEnvironment.STAGING,
    customBaseUrl = null,
    enableMeet = true,
    useCustomUI = false
)

val client = VBotClient(applicationContext)
if (!client.isSetup()) {
    client.setup(config)
}

// Option 1: Callback (invoked on the Main thread)
client.connect(token = vbotToken, tokenFirebase = fcmToken) { _, error ->
    if (error == null) {
        val displayName = client.userDisplayName()
        val meetReady = client.isMeetAvailable()
    } else {
        // error.code / error.message
    }
}

// Option 2: Suspend in a coroutine (throws VBotException on error)
lifecycleScope.launch {
    try {
        client.connectAwait(token = vbotToken, tokenFirebase = fcmToken)
        val displayName = client.userDisplayName()
        val meetReady = client.isMeetAvailable()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
VBotConfig config = new VBotConfig(
        VBotEnvironment.STAGING,
        null,   // customBaseUrl
        true,   // enableMeet
        false   // useCustomUI
);

VBotClient client = new VBotClient(getApplicationContext());
if (!client.isSetup()) {
    client.setup(config);
}

// Result is returned directly on the Main thread
client.connect(vbotToken, fcmToken, (res, error) -> {
    if (error == null) {
        String displayName = client.userDisplayName();
        boolean meetReady = client.isMeetAvailable();
    } else {
        int code = error.getCode();
        String msg = error.getMessage();
    }
});
```

:::

Querying account status:

```kotlin
client.isSetup()            // Whether setup() has been called
client.isUserConnected()    // Whether a token is stored locally
client.isMeetAvailable()    // Whether the account and video/group/meeting features are ready
client.userDisplayName()    // Account display name or null
client.userToken()          // Current user token or null
client.getStateAccount()    // AccountRegistrationState (Progress, Ok, Error, None)
client.getAccountUsername() // Internal account identifier or null
```

## Fetching the Hotline List (`getHotlines` / `getHotlinesAwait`)

Use this to retrieve the account's available hotline numbers for contact center outbound calls:

::: code-group

```kotlin [Kotlin (Callback & Coroutine)]
// Option 1: Callback on the Main thread
client.getHotlines { hotlines, error ->
    if (error == null && hotlines != null) {
        hotlines.forEach { hotline ->
            Log.d("VBot", "${hotline.name} - ${hotline.phoneNumber}")
        }
    } else {
        // error?.code / error?.message
    }
}

// Option 2: Coroutine suspend
lifecycleScope.launch {
    try {
        val hotlines: List<Hotline> = client.getHotlinesAwait()
        hotlines.forEach { hotline ->
            Log.d("VBot", "${hotline.name} - ${hotline.phoneNumber}")
        }
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.getHotlines((hotlines, error) -> {
    if (error == null && hotlines != null) {
        for (Hotline hotline : hotlines) {
            Log.d("VBot", hotline.getName() + " - " + hotline.getPhoneNumber());
        }
    } else if (error != null) {
        Log.e("VBot", error.getCode() + ": " + error.getMessage());
    }
});
```

:::

Each `Hotline` item contains 2 properties: `name: String` (hotline display name) and `phoneNumber: String` (hotline phone number).

## Disconnecting (`disconnect` / `disconnectAwait`)

`disconnect()` ends any active calls, unregisters push tokens from the system, signs out on the server, and clears all locally stored authentication data:

::: code-group

```kotlin [Kotlin]
// Callback
client.disconnect { _, error ->
    if (error != null) {
        // Server sign-out failed (network loss, timeout, etc.), but local session data has been cleared
    }
}

// Or Coroutine suspend
lifecycleScope.launch {
    try {
        client.disconnectAwait()
    } catch (e: VBotException) {
        // e.error.code / e.error.message
    }
}
```

```java [Java]
client.disconnect((res, error) -> {
    if (error != null) {
        // Local session data is always cleared even if the sign-out API call fails
    }
});
```

:::

> Note the distinction: `endCall()` only ends the current call; `disconnect()` signs the account out completely. After `disconnect()` (or before `connect()`), guest meeting access via `joinAsGuest(...)` still works normally.

## Next Steps

- [Calls](/en/v2-beta/android-sdk/calls) - Contact center voice calls, 1-on-1 voice/video calls, Group Calls & `ClientListener`
- [Online Meetings](/en/v2-beta/android-sdk/meetings) - Create, join, and manage meetings (`createMeeting`, `joinMeeting`, `joinAsGuest`)
- [Push Notifications](/en/v2-beta/android-sdk/push-notification) - Configure FCM to receive incoming calls when the app is in the background or terminated
