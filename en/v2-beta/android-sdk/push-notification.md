---
outline: deep
---

# Push Notifications

> **Beta · Staging:** Applies to Android SDK `2.0.0` on the `VBotEnvironment.STAGING` environment. See the stable release at [Android SDK (1.x)](/en/android-sdk/push-notification).

The VBot Android SDK uses Google Firebase Cloud Messaging (FCM) to receive incoming call notifications for contact center voice calls, 1-on-1 voice/video calls, and **Group Call** invitations.

## On Firebase Console

1. Create a Project in the Firebase Console.
2. Add your Android app to the Project you created.
3. Download the <span class="highlight-text">google-services.json</span> file.
4. Go to <span class="highlight-text">Project Settings</span> → <span class="highlight-text">Service accounts</span> → <span class="highlight-text">Firebase Admin SDK</span>.
5. On the screen that appears, select <span class="highlight-text">Java</span> and click <span class="highlight-text">Generate new private key</span>.

![Push1](/Push-Notification/Push1.png)

6. Open the downloaded JSON file and copy its entire contents.

## On the VBot Website

1. Sign in with an Admin account at the [VBot.vn](https://vbot.vn) portal.
2. Navigate to <span class="highlight-text">Group Settings</span> → <span class="highlight-text">SDK Mobile Push</span>.
3. Click <span style="color: #22c55e;">+ Add New</span>.

![Push2](/Push-Notification/Push2.png)

4. Enter your application name.
5. Select the type <span class="highlight-text">FCM Push Credential (Android)</span>.
6. Paste the copied Service Account JSON content into the <span class="highlight-text">KEY</span> field and click <span class="highlight-text">Save</span>.

![Push3](/Push-Notification/Push3.avif)

::: tip Additional Configuration for Voice/Video Calls & Group Calls (`v2.0.0`)
In addition to the contact center setup above, if your project uses 1-on-1 voice/video calling and **Group Call** invitations, upload the **Firebase Service Account** JSON file to your organization's **Push Settings** on the admin portal with an `identifier` matching your Android app's `applicationId` (for example, `com.example.vbotphone`).
:::

## In Your Android App Project

Add <span class="highlight-text">google-services.json</span> to your <span class="highlight-text">app</span> directory.

![Push4](/Push-Notification/Push4.png)

In <span class="highlight-text">build.gradle(.kts)</span> (Module `:app`), add the Firebase Messaging dependency and the Google Services plugin:

```groovy
dependencies {
    implementation platform('com.google.firebase:firebase-bom:32.4.0')
    implementation 'com.google.firebase:firebase-messaging-ktx:23.3.1'
}
```

```groovy
plugins {
    id 'com.google.gms.google-services'
}
```

In <span class="highlight-text">build.gradle</span> (Project), under `plugins`, add the following line:

```groovy
id 'com.google.gms.google-services'
```

## Receiving Incoming Calls (`updatePushToken` & `handlePushNotification`)

The VBot SDK **does not** declare its own `FirebaseMessagingService`. Your app owns the service and forwards the push token and push payload to `VBotClient`. This allows the SDK to **coexist** safely with `firebase_messaging` or your existing business notification service without competing for `MESSAGING_EVENT`.

In <span class="highlight-text">AndroidManifest.xml</span>, inside the `<application>` tag, declare **your own app's** service:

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

Starting from **v2.0.0**, use `updatePushToken(token)` and `handlePushNotification(data)` to receive push notifications for both contact center calls and incoming 1-on-1 voice/video & Group Calls (the legacy `1.x` push handling method has been removed in `2.0.0`):

::: code-group

```kotlin [Kotlin]
class FirebaseService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        obtainClient().updatePushToken(token)
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val data = HashMap(remoteMessage.data)
        val result = obtainClient().handlePushNotification(data)
        if (!result.handled) {
            // Not a VBot call notification -> display your app's own business notification
        }
    }

    private fun obtainClient(): VBotClient {
        // VBotClient automatically restores the VBotConfig saved from the previous setup();
        // only falls back to STAGING if the app has never called setup().
        return VBotClient(applicationContext).apply {
            if (!isSetup()) {
                setup(VBotConfig(VBotEnvironment.STAGING))
            }
        }
    }
}
```

```java [Java]
public class FirebaseService extends FirebaseMessagingService {
    @Override
    public void onNewToken(@NonNull String token) {
        obtainClient().updatePushToken(token);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage remoteMessage) {
        Map<String, String> data = new HashMap<>(remoteMessage.getData());
        VBotPushDispatchResult result = obtainClient().handlePushNotification(data);
        if (!result.getHandled()) {
            // Not a VBot call notification -> display your app's own business notification
        }
    }

    private VBotClient obtainClient() {
        VBotClient client = new VBotClient(getApplicationContext());
        if (!client.isSetup()) {
            client.setup(new VBotConfig(VBotEnvironment.STAGING));
        }
        return client;
    }
}
```

:::

### Return Value: `VBotPushDispatchResult`

`handlePushNotification(data)` automatically routes both contact center calls and incoming 1-on-1 voice/video & Group Call invitations, while enforcing mutual exclusion if a call is already active (`anotherCallInProgress`).

| Property / Value | Type | Description |
| --- | --- | --- |
| `handled` | `Boolean` | `true` if the payload belongs to VBot and the SDK handled it; `false` if it is a non-VBot notification or was ignored |
| `channel` | `VBotPushDispatchChannel` | Channel that received the payload (`SIP`, `MEET`, `IGNORED`) |

| `VBotPushDispatchChannel` Value | Meaning |
| --- | --- |
| `SIP` | Incoming contact center voice call notification (or ringing cancellation) |
| `MEET` | Incoming 1-on-1 voice/video call, **Group Call** invitation, or missed/canceled call update |
| `IGNORED` | Not a VBot notification, invalid payload, or ignored because another call is already active |

::: info Behavior in Custom UI Mode (`useCustomUI = true`)
When initialized with `VBotConfig(..., useCustomUI = true)`, upon receiving an incoming call notification from FCM, the SDK **does not open any built-in library Activity**. Instead, it posts a standard notification pointing to your app's launcher Activity with direct answer / decline actions, and emits `onIncomingCall(callerName, video)` to `ClientListener`.
:::

::: tip If Your App Already Uses `firebase_messaging` (Flutter) or a Custom FCM Service
If your app already has a `FirebaseMessagingService` handling business notifications, forward `remoteMessage.data` to `handlePushNotification(data)` inside your existing `onMessageReceived`. When `result.handled == false`, continue displaying your business notification as usual. Android only allows one service to receive `MESSAGING_EVENT`, so do not declare a second service for VBot.
:::

## Next Steps

- [Initialization & Connection](/en/v2-beta/android-sdk/initialization) — Pass `fcmToken` into `connect(...)`
- [Custom UI](/en/v2-beta/android-sdk/custom-ui) — Configure `singleTop` & `onNewIntent` when using `useCustomUI = true`
