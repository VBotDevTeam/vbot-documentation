---
outline: deep
---

# Initialization & Connection

Guide to declaring permissions, configuring `VBotConfig`, initializing `VBotClient`, connecting an account, and disconnecting on Android (`1.x`).

## 1. Permissions

The SDK already declares 3 permissions in its library manifest: `DISABLE_KEYGUARD`, `POST_NOTIFICATIONS`, and `USE_FULL_SCREEN_INTENT`. **Your app must declare** the following in `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

Request **runtime permissions** before making or receiving calls - `RECORD_AUDIO` is required for voice calls and `POST_NOTIFICATIONS` is required on Android 13+:

```kotlin
private val permissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { result ->
    val micGranted = result[Manifest.permission.RECORD_AUDIO] == true
    // micGranted == false -> block the call flow and guide the user to enable it in Settings
}

private fun requestCallPermissions() {
    val needed = mutableListOf(Manifest.permission.RECORD_AUDIO)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        needed.add(Manifest.permission.POST_NOTIFICATIONS)
    }
    permissionLauncher.launch(needed.toTypedArray())
}
```

## 2. Configuration (`VBotConfig` & `VBotEnvironment`)

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `environment` | `VBotEnvironment` | `VBotEnvironment.PRODUCTION` | Connection environment (`PRODUCTION`, `STAGING`, `SANDBOX`) |
| `customBaseUrl` | `String?` | `null` | Custom API URL to override the default environment configuration |

## 3. Initialization (`setup`) & Connection (`connect`)

Call `client.setup(config)` before connecting, then call `client.connect(token, tokenFirebase)` to sign the SDK account in to the PBX:

```kotlin
val config = VBotConfig(
    environment = VBotEnvironment.PRODUCTION, // PRODUCTION (default), STAGING, or SANDBOX
    customBaseUrl = null                      // Custom API URL if you want to override the environment
)

val client = VBotClient(context)
client.setup(config) // Or client.setup() to use the default configuration

// Connect VBotClient - Returns the result once via completion
client.connect(token = "vbot-token", tokenFirebase = "fcm-token") { displayName, error ->
    if (error == null) {
        // Connected successfully - DisplayName is the account's display name
    } else {
        // Failed - Inspect error.code / error.message
    }
}
```

Where:
- **`token`**: The account identification token issued by your backend (see [Backend Provisioning Guide](/en/web/backend-provisioning)) or copied from the admin portal for quick testing.
- **`tokenFirebase`**: The device's FCM push token so the server can deliver incoming call notifications.

## 4. Disconnecting (`disconnect`)

`disconnect()` ends any ongoing call, signs out from the server, and clears local session state. The result is returned via the `VBotCompletion` callback:

```kotlin
client.disconnect { _, error ->
    if (error != null) {
        // Server sign-out failed (offline, timeout...) - Local session has been cleared
    }
}
```

> **Difference:** `endCall()` only ends the active call; `disconnect()` signs the account out of the PBX completely.

---

**Next steps:**
- [Calls](/en/android-sdk/calls) - Listen to events, make outgoing calls, receive incoming calls, and control active calls
- [Push Notifications](/en/android-sdk/push-notification) - Retrieve `tokenFirebase` and handle incoming calls via FCM
