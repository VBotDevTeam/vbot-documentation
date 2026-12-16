---
outline: deep
---

# Push Notifications

The VBot Android SDK uses Google Firebase Cloud Messaging (FCM) to wake up the application and receive incoming call notifications.

## 1. Configure on Firebase Console

1. Create a new Firebase Project (or select an existing one) and add your Android app to the Project.
2. Download the `google-services.json` file.
3. Go to <span class="highlight-text">Project Settings</span> → <span class="highlight-text">Service accounts</span> → <span class="highlight-text">Firebase Admin SDK</span>.
4. Select <span class="highlight-text">Java</span>, then click <span class="highlight-text">Generate new private key</span> to download the service account JSON key file.

![Push1](/Push-Notification/Push1.png)

5. Open the downloaded JSON file and copy its entire contents.

## 2. Register the Credential on VBot.vn

1. Sign in with an Admin account at [VBot.vn](https://vbot.vn).
2. Navigate to <span class="highlight-text">Group Settings</span> → <span class="highlight-text">SDK Mobile Push</span> → click <span style="color: #22c55e;">+ Add New</span>.

![Push2](/Push-Notification/Push2.png)

3. Enter the application name, select <span class="highlight-text">FCM Push Credential (Android)</span>, paste the entire copied JSON content into the <span class="highlight-text">KEY</span> field, and click <span class="highlight-text">Save</span>.

![Push3](/Push-Notification/Push3.avif)

## 3. Configure in the Android Project

1. Place the `google-services.json` file inside the `app/` directory.

![Push4](/Push-Notification/Push4.png)

2. In `build.gradle (Module :app)`, add the plugin and dependencies:

```groovy
plugins {
    id 'com.google.gms.google-services'
}

dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.4.0')
    implementation 'com.google.firebase:firebase-messaging-ktx:23.3.1'
}
```

3. In `build.gradle (Project)`, ensure the `com.google.gms.google-services` plugin is declared.

## 4. Receive & Handle Incoming Call Payloads

The VBot SDK **does not** declare its own `FirebaseMessagingService`. Your app manages its own service and forwards call payloads to `notificationCall(map)`, allowing the SDK to run safely alongside your existing business notifications without `MESSAGING_EVENT` conflicts.

1. Declare your app's service in `AndroidManifest.xml`:

```xml
<service
    android:name=".FirebaseService"
    android:exported="false"
    android:stopWithTask="false">
    <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
</service>
```

2. Pass the `HashMap<String, String>` containing the incoming call payload to the SDK inside `onMessageReceived`:

```kotlin
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        // Save the FCM token to pass into client.connect(token, tokenFirebase)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val map = HashMap(remoteMessage.data) // Must contain keys "transId" and "offCall"
        VBotClient(applicationContext).apply {
            if (!isSetup()) setup(VBotConfig(VBotEnvironment.PRODUCTION))
            notificationCall(map)
        }
    }
}
```

How `notificationCall(map)` handles payloads:
- **`offCall == "0"`**: Displays the incoming call notification and prepares the connection. If it cannot be established within **20 seconds** → emits `onCallEnded(IncomingCallTimeout)`.
- **`offCall != "0"`**: The call was canceled by the caller → cancels preparation and dismisses the notification.

::: tip If your app already uses `firebase_messaging` (Flutter)
If your project already has a service handling business notifications, inspect keys `transId`/`offCall` inside `onMessageReceived`: route call notifications to `notificationCall(map)` and keep other notifications on your existing flow. Android only allows one service to receive `MESSAGING_EVENT` — do not declare a separate service for VBot.
:::

---

**See also:**
- [Calls](/en/android-sdk/calls) — Answer (`answerCall`), decline (`declineIncomingCall`), and listen to events
- [Error Codes & Enums](/en/android-sdk/error-codes) — Look up call end reasons
